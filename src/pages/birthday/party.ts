import { useEffect } from "react";

import usePageTitle from "../../usePageTitle";

export const PARTY_PATH = "/ayeshas-birthday";

export type Photo = { id: string; url: string; thumbUrl: string; createdAt: string };

type UploadForm = { url: string; fields: Record<string, string> };

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// The party pages have their own colors, so the page behind them (seen when a
// phone over-scrolls) matches while they're open
export function usePartyPage(title: string) {
  usePageTitle(title);

  useEffect(() => {
    const html = document.documentElement;
    html.style.background = "var(--color-party-bg)";
    return () => {
      html.style.background = "";
    };
  }, []);
}

export const withCode = (path: string, code: string) =>
  code ? `${path}?code=${encodeURIComponent(code)}` : path;

async function api(input: string, init?: RequestInit) {
  const res = await fetch(input, init);
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  throw new ApiError(res.status, body.error ?? "Something went wrong. Try again in a moment.");
}

export async function fetchPhotos(code: string): Promise<Photo[]> {
  const res = await api(withCode("/api/birthday", code), { cache: "no-store" });
  return (await res.json()).photos;
}

export async function deletePhoto(id: string, adminKey: string) {
  await api(`/api/birthday?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { "x-admin-key": adminKey },
  });
}

// --- Preparing photos -------------------------------------------------------
//
// Drawing a photo onto a canvas and saving that as a new JPEG keeps only the
// pixels, so the GPS location, phone model and timestamps hidden in the
// original never leave the phone. Browsers apply the photo's rotation as they
// draw it, so it stays upright. It also turns HEIC photos into JPEGs.

async function withImage<T>(file: File, draw: (img: HTMLImageElement) => Promise<T>) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return await draw(img);
  } catch {
    throw new Error("Couldn’t read that photo.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toJpeg(img: HTMLImageElement, scale: number, quality: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * Math.min(1, scale));
  canvas.height = Math.round(img.naturalHeight * Math.min(1, scale));
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => {
        // iOS caps the memory all canvases can use, so give it back right away
        canvas.width = canvas.height = 0;
        if (blob) resolve(blob);
        else reject(new Error("Couldn’t read that photo."));
      },
      "image/jpeg",
      quality,
    ),
  );
}

const shortSide = (img: HTMLImageElement) => Math.min(img.naturalWidth, img.naturalHeight);
const longSide = (img: HTMLImageElement) => Math.max(img.naturalWidth, img.naturalHeight);

export function makePreview(file: File) {
  return withImage(file, async (img) =>
    URL.createObjectURL(await toJpeg(img, 300 / shortSide(img), 0.7)),
  );
}

// Re-encoding a full-size photo takes a lot of memory, so only one photo is
// re-encoded at a time, even while several are uploading
let encoding: Promise<unknown> = Promise.resolve();

export async function uploadPhoto(file: File, code: string, onProgress: (fraction: number) => void) {
  const encoded = encoding.then(() =>
    withImage(file, async (img) => ({
      // 4096px keeps full detail from most phones and stays under iOS's canvas size limit
      photo: await toJpeg(img, 4096 / longSide(img), 0.88),
      // The wall's grid crops thumbnails square, so size them by their short side
      thumb: await toJpeg(img, 600 / shortSide(img), 0.8),
    })),
  );
  encoding = encoded.catch(() => {});
  const { photo, thumb } = await encoded;

  const res = await api("/api/birthday", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  const forms: { photo: UploadForm; thumb: UploadForm } = await res.json();

  // Thumbnail first: the wall lists photos, so a photo never appears before its thumbnail does
  await postToS3(forms.thumb, thumb);
  await postToS3(forms.photo, photo, onProgress);
}

function postToS3({ url, fields }: UploadForm, file: Blob, onProgress?: (fraction: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) form.append(name, value);
    form.append("file", file); // S3 ignores any field after the file, so it goes last

    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("Upload failed.")));
    xhr.onerror = () => reject(new Error("No connection."));
    xhr.send(form);
  });
}
