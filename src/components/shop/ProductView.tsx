"use client";
import { useApi } from "@/lib/useApi";
import type { Artwork } from "@/lib/types";
import { ProductDetail } from "./ProductDetail";
import { ProductCard } from "./ProductCard";
import { Notice } from "@/components/ui/Notice";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ProductView({ handle }: { handle: string }) {
  const { data: art, error, status, loading, reload } = useApi<Artwork>(`/artworks/${encodeURIComponent(handle)}`);
  const related = useApi<Artwork[]>(art ? "/artworks" : null, { artForm: art?.artFormSlug, limit: 5 });

  if (loading) return <Notice>Loading artwork…</Notice>;
  if (status === 404) return <Notice>This artwork is not available.</Notice>;
  if (!art) return <Notice error={error} onRetry={reload} />;

  const others = (related.data ?? []).filter((a) => a.id !== art.id).slice(0, 4);

  return (
    <>
      <ProductDetail key={art.handle} art={art} />
      {others.length > 0 && (
        <div className="container-x pb-10 pt-4">
          <SectionHeading eyebrow="You may also like" title="More to explore" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-7">
            {others.map((a) => (
              <ProductCard key={a.handle} art={a} reveal={false} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
