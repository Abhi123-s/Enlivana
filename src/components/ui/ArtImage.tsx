import { imageUrl } from "@/lib/api";

/** An artwork photo, or a plain box when none has been uploaded yet. */
export function ArtImage({ url, alt = "" }: { url?: string | null; alt?: string }) {
  const src = imageUrl(url);
  if (!src) {
    return <div className="flex h-full w-full items-center justify-center bg-sand p-1 text-center text-[10px] uppercase tracking-widest text-muted">No photo</div>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className="h-full w-full object-cover" />;
}
