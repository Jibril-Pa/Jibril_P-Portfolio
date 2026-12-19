import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import QRCode from "qrcode";

import PartyTitle from "./PartyTitle";
import { ApiError, PARTY_PATH, deletePhoto, fetchPhotos, usePartyPage, withCode, type Photo } from "./party";

// There's no server to push new photos, so the wall checks every few seconds
const POLL_MS = 6000;

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export default function Wall() {
  usePartyPage("Ayesha's Birthday");
  const [params] = useSearchParams();
  const code = params.get("code") ?? "";
  const adminKey = params.get("key");

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  // Photos that arrived since the wall opened get a highlight as they pop in
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const seen = useRef<Set<string> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const list = await fetchPhotos(code);
      const arrived = seen.current ? list.filter((p) => !seen.current!.has(p.id)) : [];
      if (arrived.length) setFresh(new Set(arrived.map((p) => p.id)));
      seen.current = new Set(list.map((p) => p.id));
      setPhotos(list);
      setError(null);
    } catch (err) {
      // A dropped connection just waits for the next check; the server saying no is shown
      if (err instanceof ApiError) setError(err);
    } finally {
      setLoaded(true);
    }
  }, [code]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const uploadUrl = window.location.origin + withCode(`${PARTY_PATH}/upload`, code);
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toString(uploadUrl, { type: "svg", margin: 1 }).then(setQr);
  }, [uploadUrl]);

  // ----- Viewer -----

  const dialog = useRef<HTMLDialogElement>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const index = photos.findIndex((p) => p.id === viewing);
  const current = index === -1 ? null : photos[index];

  // Close if the photo being viewed gets deleted
  useEffect(() => {
    if (viewing && !current) dialog.current?.close();
  }, [viewing, current]);

  const open = (id: string) => {
    setViewing(id);
    dialog.current?.showModal();
  };
  const step = (delta: number) => setViewing(photos[(index + delta + photos.length) % photos.length].id);

  const remove = async (photo: Photo) => {
    if (!adminKey || !confirm("Delete this photo from the wall?")) return;
    try {
      await deletePhoto(photo.id, adminKey);
      setPhotos((list) => list.filter((p) => p.id !== photo.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Couldn’t delete it.");
    }
  };

  if (error && !photos.length) {
    return (
      <main className="grid min-h-screen place-items-center bg-party-bg px-4 text-center">
        <div className="flex flex-col items-center gap-5">
          <PartyTitle />
          <p className="max-w-80 text-party-muted">{error.message}</p>
        </div>
      </main>
    );
  }

  return (
    <div className="grid min-h-screen bg-party-bg md:grid-cols-[minmax(0,1fr)_320px]">
      <aside className="flex flex-col gap-5 border-b border-white/10 bg-party-card px-4 pt-7 pb-5 md:sticky md:top-0 md:order-2 md:h-screen md:gap-8 md:border-b-0 md:border-l md:px-8 md:py-10">
        <PartyTitle>
          <p className="mt-3.5 text-party-muted tabular-nums">
            {photos.length === 1 ? "1 photo" : `${photos.length} photos`}
          </p>
        </PartyTitle>

        <Link
          to={withCode(`${PARTY_PATH}/upload`, code)}
          className="inline-flex min-h-13 items-center self-start rounded-full bg-party-accent px-6 text-[17px] font-semibold text-party-ink md:hidden"
        >
          Add your photos
        </Link>

        {/* On a phone you're already here, so the code is only worth showing on big screens */}
        <div className="mt-auto hidden rounded-2xl bg-white p-4.5 text-center text-party-bg md:block">
          <div
            className="aspect-square [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qr }}
          />
          <p className="mt-3 text-[17px] font-semibold">Scan to add your photos</p>
          <p className="text-xs break-all text-party-bg/60">{uploadUrl.replace(/^https?:\/\//, "")}</p>
        </div>
      </aside>

      <main className="p-3 md:p-5">
        {loaded && !photos.length ? (
          <div className="grid min-h-[40vh] place-items-center text-center text-party-muted md:min-h-[calc(100vh-40px)]">
            <p>
              <strong className="mb-1 block font-party text-3xl font-medium text-fg">No photos yet</strong>
              Scan the code to add the first one.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-1.5 md:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] md:gap-2.5">
            {photos.map((photo) => (
              <button
                key={photo.id}
                onClick={() => open(photo.id)}
                className={`group aspect-square cursor-zoom-in overflow-hidden rounded-[10px] bg-party-tile ${
                  fresh.has(photo.id) ? "animate-party-pop" : ""
                }`}
              >
                <img
                  src={photo.thumbUrl}
                  alt="Party photo"
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </button>
            ))}
          </div>
        )}
      </main>

      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        onClose={() => setViewing(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        className="m-0 h-screen max-h-none w-screen max-w-none bg-transparent text-fg backdrop:bg-[#0a070c]/95 open:grid open:grid-cols-1 open:items-center md:open:grid-cols-[72px_minmax(0,1fr)_72px]"
      >
        <button onClick={() => dialog.current?.close()} aria-label="Close" className={`${viewerButton} fixed top-4 right-4`}>
          <X aria-hidden className="size-6" />
        </button>
        <button onClick={() => step(-1)} aria-label="Previous photo" className={`${viewerButton} max-md:fixed max-md:bottom-4 max-md:left-4 md:mx-auto`}>
          <ChevronLeft aria-hidden className="size-7" />
        </button>
        {/* Clicks around the photo fall through to the dialog, which closes it */}
        <figure className="pointer-events-none flex flex-col items-center gap-3 md:col-start-2 md:row-start-1">
          {current && (
            <>
              <img
                src={current.url}
                alt="Party photo"
                className="pointer-events-auto max-h-[calc(100vh-180px)] max-w-full object-contain md:max-h-[calc(100vh-110px)] md:rounded-lg"
              />
              <figcaption className="pointer-events-auto flex items-center gap-3.5 text-[15px] text-party-muted">
                {formatTime(current.createdAt)}
                {adminKey && (
                  <button
                    onClick={() => remove(current)}
                    className="rounded-full border border-red-400/40 px-3 py-1.5 text-[13px] text-red-300"
                  >
                    Delete photo
                  </button>
                )}
              </figcaption>
            </>
          )}
        </figure>
        <button onClick={() => step(1)} aria-label="Next photo" className={`${viewerButton} max-md:fixed max-md:right-4 max-md:bottom-4 md:mx-auto`}>
          <ChevronRight aria-hidden className="size-7" />
        </button>
      </dialog>
    </div>
  );
}

const viewerButton =
  "grid size-13 place-items-center rounded-full border border-white/10 bg-white/5 transition-colors hover:bg-white/15";
