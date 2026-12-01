"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Artwork } from "@/lib/types";
import { savePercent } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useUI } from "@/store/ui";
import { useHydrated } from "@/lib/useHydrated";
import { ArtImage } from "@/components/ui/ArtImage";
import { Price } from "@/components/ui/Price";
import { isSoldOut, sizeLabel } from "./ProductCard";

export function ProductDetail({ art }: { art: Artwork }) {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const add = useCart((s) => s.add);
  const toggle = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => s.handles.includes(art.handle));
  const notify = useUI((s) => s.notify);
  const hydrated = useHydrated();
  const save = savePercent(art.price, art.compareAt);
  const isWished = hydrated && wished;

  // The API sends the main photo first
  const views = art.images?.length ? art.images : [{ id: 0, url: art.image }];
  const soldOut = isSoldOut(art);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-in]", { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" });
    },
    { scope: root },
  );

  const accordions = [
    ["About the artwork", art.description || "No description yet."],
    ["Authenticity", "Each work is signed by the artist and ships with a certificate of authenticity emailed three to four days after delivery."],
    ["Sizes and framing", `${art.width && art.height ? `${art.width}″ wide × ${art.height}″ high. ` : ""}Frames are not included; a framing guide is sent with your order.`],
    ["Shipping and taxes", "Free shipping across India above ₹1,999. International flat rate of ₹4,000; customs duties are paid by the buyer. Prices include GST."],
    ["Delivery and returns", "Report damage within 48 hours with photos for repair, replacement or store credit. Items in expected condition are not returnable."],
  ];

  return (
    <div ref={root} className="container-x py-5 pb-24 md:py-6 lg:pb-8">
      <nav className="mb-4 text-xs text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-plum">Home</Link> /{" "}
        <Link href="/collections" className="hover:text-plum">Collections</Link> /{" "}
        <Link href={`/collections?artForm=${art.artFormSlug}`} className="hover:text-plum">{art.artForm}</Link> /{" "}
        <span className="text-ink">{art.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12">
        <div data-in className="grid gap-3 sm:grid-cols-[64px_1fr] lg:sticky lg:top-[68px]">
          <div className="order-2 flex gap-3 sm:order-1 sm:flex-col">
            {views.map((v, n) => (
              <button
                key={v.id}
                onClick={() => setView(n)}
                aria-label={`View ${n + 1}`}
                className={`aspect-[3/4] w-14 overflow-hidden border sm:w-full ${view === n ? "border-plum" : "border-line opacity-70 hover:opacity-100"}`}
              >
                <ArtImage url={v.url} />
              </button>
            ))}
          </div>
          <button
            onClick={() => setZoom((z) => !z)}
            className={`relative order-1 mx-auto aspect-[3/4] w-full max-w-[460px] overflow-hidden border border-line sm:order-2 lg:max-h-[calc(100svh-130px)] ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            aria-label="Toggle zoom"
          >
            <div className={`h-full w-full transition-transform duration-500 ${zoom ? "scale-150" : "scale-100"}`}>
              <ArtImage url={views[view]?.url} alt={art.title} />
            </div>
            <span className="absolute left-0 top-4 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-widest">Ships worldwide</span>
            <span className="absolute bottom-4 right-4 bg-white/90 px-2 py-1 text-[10px] uppercase tracking-widest">Frames not included</span>
          </button>
        </div>

        <div>
          <p data-in className="eyebrow">{[art.artForm, art.state].filter(Boolean).join(" · ")}</p>
          <h1 data-in className="font-display mt-1 text-3xl md:text-4xl">{art.title}</h1>
          <div data-in className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-y border-line py-2.5">
            <Price paise={art.price} className="text-xl font-semibold" />
            {art.compareAt && <Price paise={art.compareAt} className="text-base text-muted line-through" />}
            {save > 0 && <span className="text-sm font-semibold text-emerald-700">Save {save}%</span>}
            <span className="w-full text-[11px] text-muted">Inclusive of GST. EMI from 3 months on select cards.</span>
          </div>

          <dl data-in className="mt-3 grid grid-cols-2 gap-px border border-line bg-line text-sm sm:grid-cols-4">
            {[
              ["Size", sizeLabel(art) ?? "—"],
              ["Medium", art.medium ?? "—"],
              ["Type", art.fulfilment === "ready-to-ship" ? "Ready to ship" : "Made to order"],
              ["Delivery", art.makingDays ?? "—"],
            ].map(([k, v]) => (
              <div key={k} className="bg-white px-2.5 py-2">
                <dt className="eyebrow">{k}</dt>
                <dd className="mt-0.5 text-xs leading-snug">{v}</dd>
              </div>
            ))}
          </dl>

          <div data-in className="mt-3 flex gap-2">
            <button disabled={soldOut} onClick={() => add(art.id)} className="btn-primary !h-10 flex-1 !text-xs disabled:cursor-not-allowed disabled:opacity-40">
              {soldOut ? "Sold out" : "Add to cart"}
            </button>
            <button
              aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
              onClick={() => {
                toggle(art.handle);
                notify(wished ? "Removed from wishlist" : "Saved to wishlist");
              }}
              className="grid h-10 w-10 place-items-center border border-ink/30 hover:border-plum"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill={isWished ? "#744379" : "none"} stroke={isWished ? "#744379" : "currentColor"} strokeWidth="1.6">
                <path d="M12 21s-7.5-4.6-9.5-9.2C1.3 8.6 3 5.5 6.2 5.5c2 0 3.3 1.1 3.8 2 .5-.9 1.8-2 3.8-2 3.2 0 4.9 3.1 3.7 6.3C19.5 16.4 12 21 12 21z" />
              </svg>
            </button>
          </div>
          <a data-in href="https://wa.me/910000000000" target="_blank" rel="noreferrer" className="btn-outline mt-2 !h-10 w-full !text-xs">
            Talk to our art expert
          </a>

          <ul data-in className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-muted">
            {["Handmade by the artist", "Colour may vary slightly", "Easy replacement if damaged", "Live WhatsApp order updates"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="h-1 w-1 bg-plum" />
                {t}
              </li>
            ))}
          </ul>

          <div data-in className="mt-4 border-t border-ink">
            {accordions.map(([t, body], n) => (
              <div key={t} className="border-b border-line">
                <button onClick={() => setOpen(open === n ? null : n)} aria-expanded={open === n} className="flex w-full items-center justify-between py-2.5 text-xs font-medium uppercase tracking-[0.12em]">
                  {t} <span className="text-lg leading-none">{open === n ? "−" : "+"}</span>
                </button>
                <div className={`grid transition-all duration-300 ${open === n ? "grid-rows-[1fr] pb-3" : "grid-rows-[0fr]"}`}>
                  <p className="overflow-hidden text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* sticky mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-white p-3 lg:hidden">
        <div className="min-w-0">
          <p className="font-display truncate text-base">{art.title}</p>
          <Price paise={art.price} className="text-sm font-semibold" />
        </div>
        <button disabled={soldOut} onClick={() => add(art.id)} className="btn-primary !h-11 shrink-0 px-6 disabled:opacity-40">
          {soldOut ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
