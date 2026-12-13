"use client";
import Link from "next/link";
import type { Artwork } from "@/lib/types";
import { savePercent } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useUI } from "@/store/ui";
import { useHydrated } from "@/lib/useHydrated";
import { ArtImage } from "@/components/ui/ArtImage";
import { Price } from "@/components/ui/Price";

export const isSoldOut = (a: Artwork) => a.fulfilment === "ready-to-ship" && a.stock === 0;
export const sizeLabel = (a: Artwork) => (a.width && a.height ? `${a.width}″ × ${a.height}″` : null);

export function ProductCard({ art, reveal = true, compact = false }: { art: Artwork; reveal?: boolean; compact?: boolean }) {
  const add = useCart((s) => s.add);
  const wished = useWishlist((s) => s.handles.includes(art.handle));
  const toggle = useWishlist((s) => s.toggle);
  const notify = useUI((s) => s.notify);
  const hydrated = useHydrated();
  const save = savePercent(art.price, art.compareAt);
  const isWished = hydrated && wished;
  const soldOut = isSoldOut(art);

  return (
    <article {...(reveal ? { "data-reveal": "" } : {})} className="group relative flex flex-col bg-plum/[0.06] transition-colors hover:bg-plum/10">
      <Link href={`/products/${art.handle}`} className={`relative block overflow-hidden bg-sand ${compact ? "aspect-square" : "aspect-[3/4]"}`} aria-label={art.title}>
        <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]">
          <ArtImage url={art.image} alt={art.title} />
        </div>
        <span className="absolute left-0 top-3 bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-ink">
          {art.fulfilment === "ready-to-ship" ? "Ready to Ship" : "Made to Order"}
        </span>
        {soldOut && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/60 text-xs font-semibold uppercase tracking-[0.3em] text-ink">
            Sold out
          </span>
        )}
        {art.badge && !soldOut && (
          <span className="absolute bottom-3 left-3 bg-plum px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
            {art.badge}
          </span>
        )}
      </Link>

      <button
        onClick={() => {
          toggle(art.handle);
          notify(wished ? "Removed from wishlist" : "Saved to wishlist");
        }}
        aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={isWished}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-ink shadow-sm transition hover:scale-110"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={isWished ? "#744379" : "none"} stroke={isWished ? "#744379" : "currentColor"} strokeWidth="1.6">
          <path d="M12 21s-7.5-4.6-9.5-9.2C1.3 8.6 3 5.5 6.2 5.5c2 0 3.3 1.1 3.8 2 .5-.9 1.8-2 3.8-2 3.2 0 4.9 3.1 3.7 6.3C19.5 16.4 12 21 12 21z" />
        </svg>
      </button>

      <div className={`flex flex-1 flex-col px-3 ${compact ? "pb-3 pt-3" : "pb-4 pt-4"}`}>
        <p className="eyebrow">{[art.artForm, sizeLabel(art)].filter(Boolean).join(" · ")}</p>
        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <Link href={`/products/${art.handle}`} className="font-display min-w-0 flex-1 truncate text-xl text-ink hover:text-plum" title={art.title}>
            {art.title}
          </Link>
          <Price paise={art.price} className="shrink-0 whitespace-nowrap text-[15px] font-semibold text-ink" />
        </div>
        <div className="mt-0.5 flex items-baseline justify-between gap-3 text-[13px] text-muted">
          <p className="min-w-0 truncate">{art.state}</p>
          {(art.compareAt || save > 0) && (
            <p className="flex shrink-0 items-baseline gap-2 whitespace-nowrap">
              {art.compareAt && <Price paise={art.compareAt} className="text-muted line-through" />}
              {save > 0 && <span className="text-[11px] font-semibold text-emerald-700">Save {save}%</span>}
            </p>
          )}
        </div>
        {/* mt-auto pins the button to the bottom, so buttons line up across a row */}
        <div className={`mt-auto ${compact ? "pt-3" : "pt-4"}`}>
          <button disabled={soldOut} onClick={() => add(art.id)} className="btn-outline w-full disabled:cursor-not-allowed disabled:opacity-40">
            {soldOut ? "Sold out" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
