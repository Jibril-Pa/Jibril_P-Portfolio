// Photo wall for Ayesha's birthday (/ayeshas-birthday).
//
// Photos never pass through this function: guests ask it for a signed upload
// form (POST) and send their photo straight to S3 with it, which also keeps
// them clear of Vercel's 4.5 MB request limit. The wall asks for the photo list
// (GET), and the admin link can delete one (DELETE).
//
// Uploads are anonymous: nothing about the guest is stored, and the upload page
// re-encodes every photo before sending it, which drops location and device data.

import { DeleteObjectCommand, GetObjectCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import type { _Object } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Vercel reserves the standard AWS_* variable names, so these have their own.
const env = process.env;
const bucket = env.BIRTHDAY_S3_BUCKET;
const partyCode = env.BIRTHDAY_PARTY_CODE; // if set, links must carry ?code= to view or upload
const adminKey = env.BIRTHDAY_ADMIN_KEY; // unlocks deleting photos from the wall
const uploadsClosed = env.BIRTHDAY_UPLOADS_CLOSED === "true"; // flip on after the party

const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
const MAX_THUMB_BYTES = 2 * 1024 * 1024;
const CACHE_CONTROL = "public, max-age=31536000, immutable";
const HOUR = 60 * 60 * 1000;

let client: S3Client | undefined;

function s3() {
  const { BIRTHDAY_S3_REGION: region, BIRTHDAY_AWS_ACCESS_KEY_ID: accessKeyId, BIRTHDAY_AWS_SECRET_ACCESS_KEY: secretAccessKey } = env;
  if (!bucket || !region || !accessKeyId || !secretAccessKey) {
    throw new Error("Photo wall isn't configured: set the BIRTHDAY_S3_* and BIRTHDAY_AWS_* environment variables.");
  }
  client ??= new S3Client({
    region,
    credentials: { accessKeyId, secretAccessKey },
    // Only for S3-compatible storage, e.g. a local stand-in while testing.
    ...(env.BIRTHDAY_S3_ENDPOINT && { endpoint: env.BIRTHDAY_S3_ENDPOINT, forcePathStyle: true }),
  });
  return client;
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const allowed = (code: unknown) => !partyCode || code === partyCode;

// Lists every photo, newest first. Keys start with the upload time, so sorting
// them by name sorts them by age.
export async function GET(request: Request) {
  if (!allowed(new URL(request.url).searchParams.get("code"))) {
    return json({ error: "Scan the QR code at the party to see the photos." }, 403);
  }

  const objects: _Object[] = [];
  let ContinuationToken: string | undefined;
  do {
    const page = await s3().send(new ListObjectsV2Command({ Bucket: bucket, Prefix: "photos/", ContinuationToken }));
    objects.push(...(page.Contents ?? []));
    ContinuationToken = page.NextContinuationToken;
  } while (ContinuationToken);

  // The bucket is private, so the wall gets signed links. Signing them as of
  // the start of the hour keeps each link identical between the wall's polls,
  // so browsers reuse the images they've already downloaded instead of
  // fetching every photo again.
  const signingDate = new Date(Math.floor(Date.now() / HOUR) * HOUR);
  const sign = (Key: string) =>
    getSignedUrl(s3(), new GetObjectCommand({ Bucket: bucket, Key }), { signingDate, expiresIn: (2 * HOUR) / 1000 });

  const photos = await Promise.all(
    objects
      .filter((o) => o.Key?.endsWith(".jpg"))
      .sort((a, b) => b.Key!.localeCompare(a.Key!))
      .map(async (o) => {
        const id = o.Key!.slice("photos/".length, -".jpg".length);
        return {
          id,
          url: await sign(o.Key!),
          thumbUrl: await sign(`thumbs/${id}.jpg`),
          createdAt: o.LastModified?.toISOString(),
        };
      }),
  );
  return json({ photos });
}

// Hands out two signed upload forms (the photo and its grid thumbnail), each
// good for five minutes and only for a JPEG under the size limit.
export async function POST(request: Request) {
  const { code } = await request.json().catch(() => ({}));
  if (!allowed(code)) return json({ error: "Scan the QR code at the party to add photos." }, 403);
  if (uploadsClosed) return json({ error: "The party's over, so uploads are closed. Thank you!" }, 403);

  const id = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  const form = (Key: string, maxBytes: number) =>
    createPresignedPost(s3(), {
      Bucket: bucket!,
      Key,
      Conditions: [["content-length-range", 1, maxBytes]],
      Fields: { "Content-Type": "image/jpeg", "Cache-Control": CACHE_CONTROL },
      Expires: 300,
    });

  const [photo, thumb] = await Promise.all([
    form(`photos/${id}.jpg`, MAX_PHOTO_BYTES),
    form(`thumbs/${id}.jpg`, MAX_THUMB_BYTES),
  ]);
  return json({ photo, thumb });
}

export async function DELETE(request: Request) {
  if (!adminKey || request.headers.get("x-admin-key") !== adminKey) return json({ error: "Not allowed" }, 403);
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[\w-]+$/.test(id)) return json({ error: "Missing photo id" }, 400);

  await Promise.all(
    [`photos/${id}.jpg`, `thumbs/${id}.jpg`].map((Key) => s3().send(new DeleteObjectCommand({ Bucket: bucket, Key }))),
  );
  return new Response(null, { status: 204 });
}
