"use client";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { fmtDate, inr } from "@/lib/format";
import type { Artwork, Customer, Order } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/Shell";
import { Card, CardHeader, StatCard, StatusPill } from "@/components/ui/Kit";
import { Notice } from "@/components/ui/Notice";

const count = (r: { meta?: { total: number } }) => (r.meta ? String(r.meta.total) : "…");

export default function AdminDashboard() {
  // limit=1 is enough when only the total count is needed
  const orders = useApi<Order[]>("/admin/orders", { limit: 6 });
  const toShip = useApi<Order[]>("/admin/orders", { status: "paid", limit: 1 });
  const live = useApi<Artwork[]>("/admin/artworks", { status: "live", limit: 1 });
  const customers = useApi<Customer[]>("/admin/customers", { limit: 1 });

  return (
    <>
      <PageHeader title="Overview" subtitle="What needs your attention." actions={<Link href="/admin/orders" className="btn-outline !h-10">View orders</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Orders" value={count(orders)} icon="orders" hint="all time" href="/admin/orders" />
        <StatCard label="Paid, to process" value={count(toShip)} icon="truck" hint="waiting for you" href="/admin/orders" />
        <StatCard label="Live artworks" value={count(live)} icon="image" hint="visible in the shop" href="/admin/products" />
        <StatCard label="Customers" value={count(customers)} icon="users" hint="registered buyers" href="/admin/customers" />
      </div>

      <Card pad={false} className="mt-6">
        <div className="p-5 pb-3">
          <CardHeader title="Recent orders" action={<Link href="/admin/orders" className="text-xs font-semibold uppercase tracking-widest text-plum">View all</Link>} />
        </div>
        {orders.error ? (
          <Notice error={orders.error} onRetry={orders.reload} />
        ) : !orders.data ? (
          <Notice />
        ) : orders.data.length === 0 ? (
          <Notice>No orders yet.</Notice>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <tbody>
                {orders.data.map((o) => (
                  <tr key={o.id} className="border-t border-line/70">
                    <td className="px-5 py-3 font-semibold">{o.orderNumber}</td>
                    <td className="px-3 py-3">{o.shippingAddress.name}</td>
                    <td className="px-3 py-3 text-muted">{fmtDate(o.createdAt)}</td>
                    <td className="px-3 py-3">{inr(o.total)}</td>
                    <td className="px-5 py-3 text-right"><StatusPill status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
