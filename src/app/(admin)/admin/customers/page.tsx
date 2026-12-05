"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { fmtDate } from "@/lib/format";
import type { Customer } from "@/lib/types";
import { useUI } from "@/store/ui";
import { PageHeader } from "@/components/dashboard/Shell";
import { Avatar, Button, Card, ConfirmDialog, SearchInput, StatusPill } from "@/components/ui/Kit";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Notice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";

export default function AdminCustomers() {
  const notify = useUI((s) => s.notify);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Customer | null>(null);
  const list = useApi<Customer[]>("/admin/customers", { q: q.trim(), page, limit: 20 });
  const to = target?.status === "blocked" ? "active" : "blocked";

  const toggle = async () => {
    if (!target) return;
    try {
      await api(`/admin/customers/${target.id}/status`, { method: "PATCH", body: { status: to } });
      notify(to === "blocked" ? "Customer blocked" : "Customer unblocked");
      list.reload();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const columns: Column<Customer>[] = [
    { key: "n", header: "Customer", render: (c) => <div className="flex items-center gap-3"><Avatar name={c.name} /><div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted">{c.email}</p></div></div> },
    { key: "p", header: "Phone", render: (c) => c.phone ?? "—" },
    { key: "j", header: "Joined", render: (c) => fmtDate(c.createdAt) },
    { key: "s", header: "Status", render: (c) => <StatusPill status={c.status} /> },
    { key: "x", header: "", align: "right", render: (c) => <Button size="sm" variant={c.status === "blocked" ? "outline" : "danger"} onClick={() => setTarget(c)}>{c.status === "blocked" ? "Unblock" : "Block"}</Button> },
  ];

  return (
    <>
      <PageHeader title="Customers" subtitle="Registered buyers." />
      <Card pad={false}>
        <div className="max-w-sm p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name or email" />
        </div>
        {list.error ? (
          <Notice error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <Notice />
        ) : (
          <DataTable rows={list.data} columns={columns} pageSize={20} rowKey={(c) => String(c.id)} emptyTitle="No customers" />
        )}
        <Pager meta={list.meta} onPage={setPage} />
      </Card>
      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        danger={to === "blocked"}
        title={to === "blocked" ? "Block this customer?" : "Unblock this customer?"}
        confirmLabel={to === "blocked" ? "Block" : "Unblock"}
        message={to === "blocked" ? `${target?.name} will be signed out and cannot sign in.` : `${target?.name} will be able to sign in again.`}
        onConfirm={toggle}
      />
    </>
  );
}
