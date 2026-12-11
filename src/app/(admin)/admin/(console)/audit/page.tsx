"use client";
import { useState } from "react";
import { useApi } from "@/lib/useApi";
import { fmtDateTime } from "@/lib/format";
import type { AuditLog } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/Shell";
import { Card, SearchInput } from "@/components/ui/Kit";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Notice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";

const columns: Column<AuditLog>[] = [
  { key: "t", header: "When", render: (l) => fmtDateTime(l.createdAt) },
  { key: "w", header: "Who", render: (l) => `${l.role}${l.userId ? ` #${l.userId}` : ""}` },
  { key: "a", header: "Action", render: (l) => <span className="font-semibold">{l.action}</span> },
  { key: "e", header: "On", render: (l) => (l.entity ? `${l.entity} #${l.entityId ?? "?"}` : "—") },
  { key: "r", header: "Result", render: (l) => l.statusCode ?? "—" },
  { key: "i", header: "IP", render: (l) => l.ip ?? "—" },
];

export default function AdminAudit() {
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  const list = useApi<AuditLog[]>("/admin/audit-logs", { action: action.trim(), page, limit: 25 });

  return (
    <>
      <PageHeader title="Audit log" subtitle="Who did what, newest first." />
      <Card pad={false}>
        <div className="max-w-sm p-4">
          <SearchInput value={action} onChange={(v) => { setAction(v); setPage(1); }} placeholder="Exact action, e.g. auth.login" />
        </div>
        {list.error ? (
          <Notice error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <Notice />
        ) : (
          <DataTable rows={list.data} columns={columns} pageSize={25} rowKey={(l) => String(l.id)} emptyTitle="No entries" />
        )}
        <Pager meta={list.meta} onPage={setPage} />
      </Card>
    </>
  );
}
