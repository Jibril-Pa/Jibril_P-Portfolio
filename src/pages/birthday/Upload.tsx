import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, LoaderCircle } from "lucide-react";

import PartyTitle from "./PartyTitle";
import { PARTY_PATH, makePreview, uploadPhoto, usePartyPage, withCode } from "./party";

type Item = {
  key: number;
  file: File;
  preview?: string;
  state: "waiting" | "uploading" | "done" | "failed";
  progress: number;
  error?: string;
};

const UPLOADS_AT_ONCE = 3;

export default function Upload() {
  usePartyPage("Add photos");
  const [params] = useSearchParams();
  const code = params.get("code") ?? "";

  const [items, setItems] = useState<Item[]>([]);
  const [uploading, setUploading] = useState(false);
  // From tapping "Choose photos" until the photos arrive. After the picker
  // closes, the phone can take a while to hand over a big batch.
  const [picking, setPicking] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const queue = useRef<Item[]>([]);
  const sending = useRef(0);
  const nextKey = useRef(0);
  // Previews are made one at a time so a big batch doesn't run a phone out of memory
  const previews = useRef(Promise.resolve());

  const update = (key: number, patch: Partial<Item>) =>
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...patch } : item)));

  const send = async (item: Item) => {
    update(item.key, { state: "uploading", progress: 0, error: undefined });
    try {
      await uploadPhoto(item.file, code, (progress) => update(item.key, { progress }));
      update(item.key, { state: "done" });
    } catch (err) {
      update(item.key, { state: "failed", error: err instanceof Error ? err.message : "Upload failed." });
    }
  };

  // Photos start in the order they were picked, a few at a time, so the next
  // one is being prepared while the others are still uploading
  const pump = () => {
    while (sending.current < UPLOADS_AT_ONCE && queue.current.length) {
      sending.current++;
      setUploading(true);
      send(queue.current.shift()!).then(() => {
        sending.current--;
        pump();
        if (!sending.current) setUploading(false);
      });
    }
  };

  const add = (files: File[]) => {
    const added = files.map((file): Item => ({ key: nextKey.current++, file, state: "waiting", progress: 0 }));
    setItems((list) => [...[...added].reverse(), ...list]);
    for (const item of added) {
      previews.current = previews.current.then(() =>
        makePreview(item.file).then(
          (preview) => update(item.key, { preview }),
          () => {}, // the upload reports unreadable photos
        ),
      );
    }
    queue.current.push(...added);
    pump();
  };

  const retry = (item: Item) => {
    if (item.state !== "failed") return;
    update(item.key, { state: "waiting" });
    queue.current.push(item);
    pump();
  };

  // React doesn't pass on a file input's cancel event, so listen for it directly
  useEffect(() => {
    const el = input.current!;
    const stop = () => setPicking(false);
    el.addEventListener("cancel", stop);
    return () => el.removeEventListener("cancel", stop);
  }, []);

  useEffect(() => {
    if (!uploading) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [uploading]);

  const done = items.filter((i) => i.state === "done").length;
  const failed = items.filter((i) => i.state === "failed").length;
  const status = !items.length
    ? ""
    : done + failed < items.length
      ? items.length === 1
        ? "Sending your photo…"
        : `Sending… ${done} of ${items.length} on the wall`
      : failed
        ? `${failed} didn't send. Tap ${failed === 1 ? "it" : "them"} to try again.`
        : items.length === 1
          ? "Your photo is on the wall. Thank you!"
          : `All ${items.length} photos are on the wall. Thank you!`;

  return (
    <main className="min-h-screen bg-party-bg">
      <div className="mx-auto max-w-[520px] px-4 pt-9 pb-12">
        <PartyTitle>
          <p className="mt-3.5 text-[17px] text-party-muted">
            Share your photos from the party. They'll show up on the wall right away.
          </p>
        </PartyTitle>

        <label className="relative mt-8 flex cursor-pointer flex-col items-center gap-2.5 rounded-2xl border-[1.5px] border-dashed border-party-accent/45 bg-party-accent/5 px-4 py-7 text-center focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-party-accent">
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onClick={() => setPicking(true)}
            onChange={(e) => {
              setPicking(false);
              add([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
          <span className="inline-flex min-h-13 min-w-56 items-center justify-center rounded-full bg-party-accent px-6 text-[17px] font-semibold text-party-ink">
            Choose photos
          </span>
          <span className="text-sm text-party-muted">Take a new one or pick from your library</span>
        </label>
        <p className="mt-3.5 text-center text-[13px] text-party-muted">
          Uploads are anonymous. No names are collected, and hidden details like location are removed
          from every photo.
        </p>

        <p aria-live="polite" className="mt-5 mb-3 flex min-h-6 items-center gap-2 font-medium">
          {picking ? (
            <>
              <LoaderCircle aria-hidden className="size-4.5 animate-spin text-party-accent" />
              Getting your photos…
            </>
          ) : (
            status
          )}
        </p>
        <ul className="grid grid-cols-3 gap-2">
          {items.map((item) => (
            <li
              key={item.key}
              onClick={() => retry(item)}
              className={`relative aspect-square overflow-hidden rounded-[10px] bg-party-tile ${
                item.state === "failed" ? "cursor-pointer" : ""
              }`}
            >
              {item.preview && (
                <img
                  src={item.preview}
                  alt=""
                  className={`size-full object-cover ${item.state === "done" || item.state === "failed" ? "" : "opacity-55"}`}
                />
              )}
              {item.state === "waiting" && (
                <span className="absolute inset-0 grid place-items-center text-[13px] font-semibold">Waiting…</span>
              )}
              {item.state === "uploading" && (
                <span className="absolute inset-x-0 bottom-0 h-1.5 bg-black/40">
                  <span
                    className="block h-full bg-party-accent transition-[width] duration-200"
                    style={{ width: `${Math.round(item.progress * 100)}%` }}
                  />
                </span>
              )}
              {item.state === "done" && (
                <span className="absolute right-2 bottom-2 grid size-6.5 place-items-center rounded-full bg-emerald-300 text-emerald-950">
                  <Check aria-label="Sent" strokeWidth={3} className="size-4" />
                </span>
              )}
              {item.state === "failed" && (
                <span className="absolute inset-0 grid place-items-center bg-red-950/75 p-2 text-center text-[13px] font-semibold text-red-100">
                  {item.error} Tap to retry.
                </span>
              )}
            </li>
          ))}
        </ul>

        <Link
          to={withCode(PARTY_PATH, code)}
          className="mt-8 inline-block font-medium text-party-accent"
        >
          See the photo wall →
        </Link>
      </div>
    </main>
  );
}
