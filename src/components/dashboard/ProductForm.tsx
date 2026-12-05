"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { toPaise } from "@/lib/format";
import type { ArtForm, Artwork, Fulfilment } from "@/lib/types";
import { useUI } from "@/store/ui";
import { Button, Card, ConfirmDialog, FormField, Input, Select, StatusPill, Textarea } from "@/components/ui/Kit";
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
  const [removing, setRemoving] = useState<number | null>(null);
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

  const upload = async (files: File[]) => {
    if (!files.length || !artwork) return;
    setBusy(true);
    let added = 0;
    // One at a time so the photos keep the order they were picked in
    for (const file of files) {
      const form = new FormData();
      form.append("image", file);
      try {
        await api(`/admin/artworks/${artwork.id}/images`, { method: "POST", body: form });
        added++;
      } catch (err) {
        notify(`${file.name}: ${errorMessage(err)}`, "error");
      }
    }
    if (added) {
      notify(added === 1 ? "Photo added" : `${added} photos added`);
      onChanged();
    }
    setBusy(false);
  };

  const removePhoto = async (imageId: number) => {
    try {
      await api(`/admin/artworks/${artwork!.id}/images/${imageId}`, { method: "DELETE" });
      notify("Photo deleted");
      onChanged();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const setStatus = async (status: "live" | "hidden") => {
    try {
      await api(`/admin/artworks/${artwork!.id}/status`, { method: "PATCH", body: { status } });
      notify(status === "live" ? "Published. Buyers can see it now" : "Hidden from buyers");
      onChanged();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const photos = artwork?.images?.length ? artwork.images : artwork?.image ? [{ id: 0, url: artwork.image }] : [];
  const section = "text-[11px] font-semibold uppercase tracking-[0.22em] text-plum";
  const divided = "space-y-4 border-b border-line pb-6";

  return (
    <Card className="w-full space-y-6">
      {/* Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
        {artwork ? (
          <>
            <div className="flex items-center gap-3">
              <StatusPill status={artwork.status!} />
              <span className="text-sm text-muted">{artwork.status === "live" ? "Buyers can see this artwork." : photos.length === 0 ? "Hidden from buyers. Add a photo to make it live." : "Hidden from buyers."}</span>
            </div>
            {artwork.status === "live" ? (
              <Button size="sm" variant="outline" onClick={() => setStatus("hidden")}>Hide</Button>
            ) : (
              <Button size="sm" disabled={photos.length === 0} title={photos.length === 0 ? "Add a photo first" : undefined} onClick={() => setStatus("live")}>Make live</Button>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">Save the draft first, then add photos and make it live.</p>
        )}
      </div>

      {/* Photos */}
      {artwork && (
        <div className={divided}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className={section}>Photos <span className="font-normal normal-case tracking-normal text-muted">({photos.length})</span></h2>
          </div>
          <div className="flex flex-wrap gap-4">
            {photos.map((i, n) => (
              <div key={i.id} className="relative aspect-[3/4] w-36 overflow-hidden border border-line sm:w-40">
                <ArtImage url={i.url} alt={`${artwork.title} photo ${n + 1}`} />
                {i.id !== 0 && (
                  <button type="button" onClick={() => setRemoving(i.id)} aria-label={`Delete photo ${n + 1}`} className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center bg-white/90 text-sm leading-none text-red-600 shadow hover:bg-red-600 hover:text-white">×</button>
                )}
                {n === 0 && <span className="absolute left-1.5 top-1.5 bg-gold px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-plum-deep">Main</span>}
              </div>
            ))}
            <label className={`flex aspect-[3/4] w-36 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-line text-center text-xs uppercase tracking-widest text-muted hover:bg-sand/60 sm:w-40 ${busy ? "pointer-events-none opacity-60" : ""}`}>
              <span className="text-2xl leading-none">+</span>
              {busy ? "Uploading…" : "Add photos"}
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
            </label>
          </div>
        </div>
      )}

      <form onSubmit={save} className="space-y-6 [&_.eyebrow]:!text-[10px] [&_.eyebrow]:!tracking-[0.18em] [&_input]:!px-2.5 [&_input]:!py-1.5 [&_input]:!text-[13px] [&_select]:!px-2 [&_select]:!py-1.5 [&_select]:!text-[13px] [&_textarea]:!px-2.5 [&_textarea]:!py-1.5 [&_textarea]:!text-[13px]">
        {/* About the artwork */}
        <div className={divided}>
          <h2 className={section}>About the artwork</h2>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            <FormField label="Title"><Input required value={f.title} onChange={set("title")} /></FormField>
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
          </div>
          <FormField label="Description"><Textarea rows={4} value={f.description} onChange={set("description")} /></FormField>
        </div>

        {/* Price and delivery */}
        <div className={divided}>
          <h2 className={section}>Price and delivery</h2>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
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
        </div>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin/products" className="text-sm text-muted underline">Back to artworks</Link>
          <Button type="submit" disabled={busy}>{artwork ? "Save changes" : "Save draft"}</Button>
        </div>
      </form>

      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing !== null && removePhoto(removing)}
        title="Delete this photo?"
        message="The photo will be removed from this artwork for good. If it is the main photo, the next one takes its place."
        confirmLabel="Delete"
        danger
      />
    </Card>
  );
}
