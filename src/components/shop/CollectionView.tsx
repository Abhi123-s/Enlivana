"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import type { ArtForm, Artwork } from "@/lib/types";
import { useWishlist } from "@/store/wishlist";
import { useHydrated } from "@/lib/useHydrated";
import { Notice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";
import { ProductCard } from "./ProductCard";

const sorts = [
  { v: "newest", l: "Newest" },
  { v: "price_asc", l: "Price: low to high" },
  { v: "price_desc", l: "Price: high to low" },
];

/** In rupees, as they appear in the address bar; the API is sent paise. 0 means "no limit". */
const priceBands = [
  { label: "Under ₹5,000", min: 0, max: 5000 },
  { label: "₹5,000 – ₹10,000", min: 5000, max: 10000 },
  { label: "₹10,000 – ₹25,000", min: 10000, max: 25000 },
  { label: "Above ₹25,000", min: 25000, max: 0 },
];

const PAGE_SIZE = 12;

export function CollectionView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const query = params.toString();

  const f = {
    q: params.get("q") ?? "",
    artForm: params.get("artForm") ?? "",
    fulfilment: params.get("fulfilment") ?? "",
    min: Number(params.get("min") ?? 0),
    max: Number(params.get("max") ?? 0),
    sort: params.get("sort") ?? "newest",
    page: Number(params.get("page") ?? 1),
    wishlist: params.get("wishlist") === "1",
  };

  const artForms = useApi<ArtForm[]>("/art-forms");
  const list = useApi<Artwork[]>(f.wishlist ? null : "/artworks", {
    q: f.q,
    artForm: f.artForm,
    fulfilment: f.fulfilment,
    minPrice: f.min ? f.min * 100 : undefined,
    maxPrice: f.max ? f.max * 100 : undefined,
    sort: f.sort,
    page: f.page,
    limit: PAGE_SIZE,
  });
  const wishlist = useWishlisted(f.wishlist);

  const results = f.wishlist ? wishlist : list.data;
  const total = f.wishlist ? (wishlist?.length ?? 0) : (list.meta?.total ?? 0);
  const loading = f.wishlist ? !wishlist : list.loading;

  const push = (p: URLSearchParams) => router.replace(p.size ? `${pathname}?${p.toString()}` : pathname, { scroll: false });
  // Changing a filter goes back to page 1
  const set = (changes: Record<string, string | number | null>) => {
    const p = new URLSearchParams(query);
    p.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (!value) p.delete(key);
      else p.set(key, String(value));
    }
    push(p);
  };
  const goToPage = (page: number) => {
    const p = new URLSearchParams(query);
    p.set("page", String(page));
    push(p);
  };

  const artForm = artForms.data?.find((a) => a.slug === f.artForm);
  const active = [
    ...(artForm ? [{ k: "artForm", label: artForm.name }] : []),
    ...(f.q ? [{ k: "q", label: `“${f.q}”` }] : []),
    ...(f.wishlist ? [{ k: "wishlist", label: "Wishlist" }] : []),
  ];
  const title = f.wishlist ? "Your wishlist" : (artForm?.name ?? "All artworks");
  const blurb = artForm?.description ?? "Handmade works from across India.";

  useGSAP(
    () => {
      if (prefersReducedMotion() || !grid.current) return;
      gsap.fromTo(grid.current.children, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.04, ease: "power2.out", overwrite: true });
    },
    { dependencies: [results] },
  );

  const filters = (group: string) => (
    <div className="space-y-8">
      <Group title="Artform">
        <Check name={`${group}-form`} label="All" checked={!f.artForm} onChange={() => set({ artForm: null })} />
        {artForms.data?.map((a) => (
          <Check name={`${group}-form`} key={a.slug} label={a.name} checked={f.artForm === a.slug} onChange={() => set({ artForm: a.slug })} />
        ))}
      </Group>
      <Group title="Price">
        <Check name={`${group}-price`} label="Any price" checked={!f.min && !f.max} onChange={() => set({ min: null, max: null })} />
        {priceBands.map((b) => (
          <Check name={`${group}-price`} key={b.label} label={b.label} checked={f.min === b.min && f.max === b.max} onChange={() => set({ min: b.min, max: b.max })} />
        ))}
      </Group>
      <Group title="Delivery">
        <Check name={`${group}-delivery`} label="All" checked={!f.fulfilment} onChange={() => set({ fulfilment: null })} />
        <Check name={`${group}-delivery`} label="Ready to Ship" checked={f.fulfilment === "ready-to-ship"} onChange={() => set({ fulfilment: "ready-to-ship" })} />
        <Check name={`${group}-delivery`} label="Made to Order" checked={f.fulfilment === "made-to-order"} onChange={() => set({ fulfilment: "made-to-order" })} />
      </Group>
    </div>
  );

  return (
    <>
      <div className="border-b border-line bg-sand/50">
        <div className="container-x py-10 md:py-14">
          <nav className="mb-4 text-xs text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-plum">Home</Link> / <span className="text-ink">{title}</span>
          </nav>
          <p className="eyebrow">Collection</p>
          <h1 className="font-display mt-2 text-5xl md:text-6xl">{title}</h1>
          <p className="mt-3 max-w-xl text-muted">{blurb}</p>
        </div>
      </div>

      <div className="container-x grid gap-10 py-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <p className="eyebrow mb-5 border-b border-ink pb-3">Filters</p>
          {filters("side")}
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between gap-3 border-b border-line pb-4">
            <button onClick={() => setDrawer(true)} className="btn-outline lg:hidden">Filters</button>
            <p className="text-sm text-muted" aria-live="polite">{loading ? "Loading…" : `${total} artworks`}</p>
            <label className="flex items-center gap-2 text-sm">
              <span className="hidden text-muted sm:inline">Sort</span>
              <select value={f.sort} onChange={(e) => set({ sort: e.target.value === "newest" ? null : e.target.value })} className="border border-line bg-white px-3 py-2 text-sm outline-none focus:border-plum">
                {sorts.map((s) => (
                  <option key={s.v} value={s.v}>{s.l}</option>
                ))}
              </select>
            </label>
          </div>

          {active.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {active.map((c) => (
                <button key={c.k} onClick={() => set({ [c.k]: null })} className="flex items-center gap-2 bg-sand px-3 py-1.5 text-xs">
                  {c.label} <span aria-hidden>×</span>
                </button>
              ))}
              <button onClick={() => router.replace(pathname)} className="px-2 text-xs text-muted underline">Clear all</button>
            </div>
          )}

          {!f.wishlist && list.error ? (
            <Notice error={list.error} onRetry={list.reload} />
          ) : !results ? (
            <Notice>Loading artworks…</Notice>
          ) : results.length === 0 ? (
            <div className="border border-dashed border-line py-24 text-center">
              <p className="font-display text-3xl">No artworks to show</p>
              <p className="mt-2 text-sm text-muted">{query ? "Try removing a filter." : "New works are on the way."}</p>
              {query && <button onClick={() => router.replace(pathname)} className="btn-primary mt-6">Reset filters</button>}
            </div>
          ) : (
            <div ref={grid} className="grid grid-cols-2 gap-x-4 gap-y-10 xl:grid-cols-3 xl:gap-x-7">
              {results.map((a) => (
                <ProductCard key={a.handle} art={a} reveal={false} />
              ))}
            </div>
          )}
          {!f.wishlist && (
            <div className="mt-8">
              <Pager meta={list.meta} onPage={goToPage} />
            </div>
          )}
        </div>
      </div>

      {/* mobile filter drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${drawer ? "" : "pointer-events-none"}`}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-ink/40 transition-opacity ${drawer ? "opacity-100" : "opacity-0"}`} />
        <div className={`absolute inset-y-0 left-0 flex w-[320px] max-w-[88vw] flex-col bg-white transition-transform duration-300 ${drawer ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <p className="font-display text-2xl">Filters</p>
            <button onClick={() => setDrawer(false)} aria-label="Close filters" className="text-2xl leading-none">×</button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{filters("drawer")}</div>
          <div className="border-t border-line p-5">
            <button onClick={() => setDrawer(false)} className="btn-primary w-full">Show {total} artworks</button>
          </div>
        </div>
      </div>
    </>
  );
}

/** The wishlist is saved in this browser, so each saved artwork is fetched on its own. */
function useWishlisted(enabled: boolean) {
  const hydrated = useHydrated();
  const handles = useWishlist((s) => s.handles);
  const [items, setItems] = useState<Artwork[]>();
  const key = handles.join(",");

  useEffect(() => {
    if (!enabled || !hydrated) return;
    let stale = false;
    const saved = key.split(",").filter(Boolean).slice(0, 30);
    // Artworks that are no longer on sale are simply left out
    Promise.all(saved.map((h) => api<Artwork>(`/artworks/${encodeURIComponent(h)}`).catch(() => null))).then((found) => {
      if (!stale) setItems(found.filter((a): a is Artwork => !!a));
    });
    return () => {
      stale = true;
    };
  }, [enabled, hydrated, key]);

  return enabled ? items : undefined;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em]">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  );
}

function Check({ name, label, checked, onChange }: { name: string; label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-ink/85 hover:text-plum">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-4 w-4 accent-plum" />
      {label}
    </label>
  );
}
