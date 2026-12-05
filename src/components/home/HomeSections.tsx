"use client";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import type { ArtForm, Artwork } from "@/lib/types";
import { ArtImage } from "@/components/ui/ArtImage";
import { Notice } from "@/components/ui/Notice";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Price } from "@/components/ui/Price";
import { ProductCard } from "@/components/shop/ProductCard";

export function ArtformTiles() {
  const artForms = useApi<ArtForm[]>("/art-forms");
  // The newest artworks supply a picture for art forms that have none of their own
  const artworks = useApi<Artwork[]>("/artworks", { limit: 50 });

  return (
    <div className="container-x py-12 sm:py-16 lg:py-20">
      <SectionHeading eyebrow="Shop by tradition" title="Explore artforms" action="All collections" href="/collections" />
      {artForms.error ? (
        <Notice error={artForms.error} onRetry={artForms.reload} />
      ) : !artForms.data ? (
        <Notice />
      ) : artForms.data.length === 0 ? (
        <Notice>New art forms are on the way.</Notice>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {artForms.data.map((f) => (
            <Link
              key={f.slug}
              href={`/collections?artForm=${f.slug}`}
              className="group flex flex-col border border-line bg-white p-3 transition-shadow hover:shadow-md sm:p-4"
            >
              <div className="aspect-square overflow-hidden bg-sand">
                <div className="h-full w-full transition-transform duration-700 group-hover:scale-105">
                  <ArtImage url={f.image ?? artworks.data?.find((a) => a.artFormSlug === f.slug)?.image} alt={f.name} />
                </div>
              </div>
              {(() => {
                const prices = (artworks.data ?? []).filter((a) => a.artFormSlug === f.slug).map((a) => a.price);
                const from = prices.length ? Math.min(...prices) : null;
                return (
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <p className="font-display min-w-0 truncate text-xl">{f.name}</p>
                    {from !== null && (
                      <Price paise={from} className="shrink-0 whitespace-nowrap text-[15px] font-semibold text-ink" />
                    )}
                  </div>
                );
              })()}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** Newest artworks. Not shown while it is commented out on the home page. */
export function FeaturedGrid() {
  const { data } = useApi<Artwork[]>("/artworks", { limit: 8 });
  if (!data?.length) return null;
  return (
    <div className="container-x pt-20">
      <SectionHeading eyebrow="Just added" title="New artworks" action="View all" href="/collections" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-7">
        {data.map((a) => (
          <ProductCard key={a.handle} art={a} reveal={false} />
        ))}
      </div>
    </div>
  );
}
