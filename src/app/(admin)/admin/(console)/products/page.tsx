"use client";
import Link from "next/link";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { inr } from "@/lib/format";
import type { Artwork, ArtworkStatus } from "@/lib/types";
import { useUI } from "@/store/ui";
import { PageHeader } from "@/components/dashboard/Shell";
import { Button, Card, SearchInput, StatusPill, Tabs } from "@/components/ui/Kit";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { ArtImage } from "@/components/ui/ArtImage";
import { Notice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";

type Tab = "all" | ArtworkStatus;

export default function AdminProducts() {
  const notify = useUI((s) => s.notify);
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const list = useApi<Artwork[]>("/admin/artworks", { status: tab === "all" ? undefined : tab, q: q.trim(), page, limit: 20 });

  const setStatus = async (a: Artwork, status: ArtworkStatus) => {
    try {
      await api(`/admin/artworks/${a.id}/status`, { method: "PATCH", body: { status } });
      notify(status === "live" ? `${a.title} is now live` : `${a.title} is hidden from buyers`);
      list.reload();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const columns: Column<Artwork>[] = [
    {
      key: "t",
      header: "Artwork",
      render: (a) => (
        <div className="flex items-center gap-3">
          <div className="h-14 w-11 shrink-0 overflow-hidden"><ArtImage url={a.image} /></div>
          <div><p className="font-semibold">{a.title}</p><p className="text-xs text-muted">{a.sku}</p></div>
        </div>
      ),
    },
    { key: "f", header: "Art form", render: (a) => a.artForm },
    { key: "p", header: "Price", render: (a) => inr(a.price) },
    { key: "q", header: "Stock", render: (a) => (a.fulfilment === "made-to-order" ? "Made to order" : a.stock) },
    { key: "s", header: "Status", render: (a) => <StatusPill status={a.status!} /> },
    {
      key: "x",
      header: "",
      align: "right",
      render: (a) => (
        <div className="flex justify-end gap-2">
          <Link href={`/admin/products/${a.id}/edit`} className="inline-flex h-8 items-center border border-ink/30 px-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] hover:bg-ink hover:text-white">Edit</Link>
          {a.status === "live" ? (
            <Button size="sm" variant="outline" onClick={() => setStatus(a, "hidden")}>Hide</Button>
          ) : (
            <Button size="sm" disabled={!a.image} title={a.image ? undefined : "Add a photo first"} onClick={() => setStatus(a, "live")}>Publish</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Artworks" subtitle="Only live artworks are visible to buyers." actions={<Link href="/admin/products/new" className="btn-primary !h-10 !px-5 !text-[11.5px]">+ Add artwork</Link>} />
      <Card pad={false}>
        <div className="px-5 pt-4">
          <Tabs<Tab> value={tab} onChange={(t) => { setTab(t); setPage(1); }} tabs={(["all", "live", "draft", "hidden"] as Tab[]).map((t) => ({ id: t, label: t }))} />
        </div>
        <div className="max-w-sm p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search title or SKU" />
        </div>
        {list.error ? (
          <Notice error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <Notice />
        ) : (
          <DataTable rows={list.data} columns={columns} pageSize={20} rowKey={(a) => String(a.id)} emptyTitle="No artworks" emptyMessage="Add your first artwork." />
        )}
        <Pager meta={list.meta} onPage={setPage} />
      </Card>
    </>
  );
}
