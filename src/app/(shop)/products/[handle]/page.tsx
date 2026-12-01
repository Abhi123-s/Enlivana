import type { Metadata } from "next";
import { ProductView } from "@/components/shop/ProductView";
import { API_URL } from "@/lib/api";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  try {
    const res = await fetch(`${API_URL}/api/v1/artworks/${encodeURIComponent(handle)}`, { next: { revalidate: 300 } });
    if (res.ok) return { title: `${(await res.json()).data.title} · Enlivana` };
  } catch {
    // The page itself reports the problem
  }
  return { title: "Artwork · Enlivana" };
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return <ProductView handle={handle} />;
}
