"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { toPaise } from "@/lib/format";
import type { ArtForm, Artwork, Fulfilment } from "@/lib/types";
import { useUI } from "@/store/ui";
import { Button, Card, FormField, Input, Select, StatusPill, Textarea } from "@/components/ui/Kit";
import { ArtImage } from "@/components/ui/ArtImage";
import { Notice } from "@/components/ui/Notice";

/** Create or edit an artwork. Loads what it needs, then shows the fields. */
export function ProductForm({ id }: { id?: number }) {
  const artForms = useApi<ArtForm[]>("/admin/art-forms");
  const artwork = useApi<Artwork>(id ? `/admin/artworks/${id}` : null);
  const error = artForms.error ?? artwork.error;

  if (error) return <Notice error={error} onRetry={() => { artForms.reload(); artwork.reload(); }} />;
  if (!artForms.data || (id && !artwork.data)) return <Notice />;
  if (!artForms.data.length) {
    return (
      <Card>
        <p className="text-sm">Add an art form first. <Link href="/admin/categories" className="text-plum underline">Go to art forms</Link></p>
      </Card>
    );
  }
  return <Fields artForms={artForms.data} artwork={artwork.data} onChanged={artwork.reload} />;
}

const rupees = (paise?: number | null) => (paise ? String(paise / 100) : "");

function Fields({ artForms, artwork, onChanged }: { artForms: ArtForm[]; artwork?: Artwork; onChanged: () => void }) {
  const router = useRouter();
  const notify = useUI((s) => s.notify);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState({
    title: artwork?.title ?? "",
    artFormId: String(artwork?.artFormId ?? artForms[0].id),
    medium: artwork?.medium ?? "",
    state: artwork?.state ?? "",
    badge: artwork?.badge ?? "",
    width: String(artwork?.width ?? ""),
    height: String(artwork?.height ?? ""),
    description: artwork?.description ?? "",
    price: rupees(artwork?.price),
    compareAt: rupees(artwork?.compareAt),
    fulfilment: artwork?.fulfilment ?? ("made-to-order" as Fulfilment),
    makingDays: artwork?.makingDays ?? "",
    stock: String(artwork?.stock ?? 1),
  });
  const set = (key: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [key]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    // The API does not accept empty text, so empty optional fields are left out
    const text = (v: string) => v.trim() || undefined;
    const body = {
      title: f.title,
      artFormId: Number(f.artFormId),
      medium: text(f.medium),
      state: text(f.state),
      description: text(f.description),
      makingDays: text(f.makingDays),
      width: f.width ? Number(f.width) : undefined,
      height: f.height ? Number(f.height) : undefined,
      price: toPaise(f.price),
      compareAt: f.compareAt ? toPaise(f.compareAt) : null,
      badge: f.badge.trim() || null,
      fulfilment: f.fulfilment,
      stock: f.fulfilment === "ready-to-ship" ? Number(f.stock) : 0,
    };
    try {
      const saved = await api<Artwork>(artwork ? `/admin/artworks/${artwork.id}` : "/admin/artworks", { method: artwork ? "PATCH" : "POST", body });
      notify("Saved");
      if (artwork) onChanged();
      else router.replace(`/admin/products/${saved.id}/edit`); // photos are added on the edit page
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  };

  const upload = async (file?: File) => {
    if (!file || !artwork) return;
    const form = new FormData();
    form.append("image", file);
    setBusy(true);
    try {
      await api(`/admin/artworks/${artwork.id}/images`, { method: "POST", body: form });
      notify("Photo added");
      onChanged();
    } catch (err) {
      notify(errorMessage(err));
    }
    setBusy(false);
  };

  const setStatus = async (status: "live" | "hidden") => {
    try {
      await api(`/admin/artworks/${artwork!.id}/status`, { method: "PATCH", body: { status } });
      notify(status === "live" ? "Published. Buyers can see it now" : "Hidden from buyers");
      onChanged();
    } catch (err) {
      notify(errorMessage(err));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <Card>
        <form onSubmit={save} className="space-y-5">
          <FormField label="Title"><Input required value={f.title} onChange={set("title")} /></FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Art form">
              <Select value={f.artFormId} onChange={set("artFormId")}>
                {artForms.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Medium"><Input value={f.medium} onChange={set("medium")} /></FormField>
            <FormField label="Width (inches)"><Input type="number" min="0.1" step="any" value={f.width} onChange={set("width")} /></FormField>
            <FormField label="Height (inches)"><Input type="number" min="0.1" step="any" value={f.height} onChange={set("height")} /></FormField>
            <FormField label="State of origin"><Input value={f.state} onChange={set("state")} /></FormField>
            <FormField label="Badge (optional)"><Input value={f.badge} onChange={set("badge")} /></FormField>
            <FormField label="Selling price (₹)"><Input required type="number" min="1" step="0.01" value={f.price} onChange={set("price")} /></FormField>
            <FormField label="Original price (₹, optional)"><Input type="number" min="1" step="0.01" value={f.compareAt} onChange={set("compareAt")} /></FormField>
            <FormField label="Fulfilment">
              <Select value={f.fulfilment} onChange={set("fulfilment")}>
                <option value="made-to-order">Made to order</option>
                <option value="ready-to-ship">Ready to ship</option>
              </Select>
            </FormField>
            {f.fulfilment === "ready-to-ship" && (
              <FormField label="Units in stock"><Input type="number" min="0" step="1" value={f.stock} onChange={set("stock")} /></FormField>
            )}
            <FormField label="Delivery time" hint="For example: 3–4 weeks"><Input value={f.makingDays} onChange={set("makingDays")} /></FormField>
          </div>
          <FormField label="Description"><Textarea rows={6} value={f.description} onChange={set("description")} /></FormField>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5">
            <Link href="/admin/products" className="self-center text-sm text-muted underline">Back to artworks</Link>
            <Button type="submit" disabled={busy}>{artwork ? "Save changes" : "Save draft"}</Button>
          </div>
        </form>
      </Card>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {artwork ? (
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusPill status={artwork.status!} />
              {artwork.status === "live" ? (
                <Button size="sm" variant="outline" onClick={() => setStatus("hidden")}>Hide</Button>
              ) : (
                <Button size="sm" onClick={() => setStatus("live")}>Publish</Button>
              )}
            </div>
            <div className="aspect-[3/4] overflow-hidden"><ArtImage url={artwork.image} alt={artwork.title} /></div>
            <div className="flex flex-wrap gap-2">
              {artwork.images?.slice(1).map((i) => (
                <div key={i.id} className="h-16 w-12 overflow-hidden"><ArtImage url={i.url} /></div>
              ))}
            </div>
            <label className="btn-outline !h-10 w-full cursor-pointer">
              {busy ? "Please wait…" : "Upload photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <p className="text-xs text-muted">JPG, PNG or WebP up to 5 MB. The first photo is the main one.</p>
          </Card>
        ) : (
          <Card><p className="text-sm text-muted">Save the draft, then add photos and publish.</p></Card>
        )}
      </aside>
    </div>
  );
}
