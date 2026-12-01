"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/lib/useApi";
import { useRequireUser } from "@/lib/useRequireUser";
import { fmtDate, inr } from "@/lib/format";
import type { Order } from "@/lib/types";
import { StatusPill } from "@/components/ui/Kit";
import { Notice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";

export default function OrdersPage() {
  const user = useRequireUser();
  const [page, setPage] = useState(1);
  const { data, meta, error, loading, reload } = useApi<Order[]>(user ? "/orders" : null, { page, limit: 10 });

  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="font-display border-b border-ink pb-5 text-4xl">My orders</h1>
      {error ? (
        <Notice error={error} onRetry={reload} />
      ) : !data || loading ? (
        <Notice />
      ) : data.length === 0 ? (
        <Notice>You have not placed an order yet.</Notice>
      ) : (
        <ul className="divide-y divide-line">
          {data.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:text-plum">
                <span className="font-semibold">{o.orderNumber}</span>
                <span className="text-sm text-muted">{fmtDate(o.createdAt)}</span>
                <span>{inr(o.total)}</span>
                <StatusPill status={o.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pager meta={meta} onPage={setPage} />
    </div>
  );
}
