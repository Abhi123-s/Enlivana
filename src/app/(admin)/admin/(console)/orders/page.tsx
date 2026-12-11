"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { fmtDate, inr } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { useUI } from "@/store/ui";
import { OrderSummary } from "@/components/account/OrderSummary";
import { PageHeader } from "@/components/dashboard/Shell";
import { Button, Card, ConfirmDialog, FormField, Input, Modal, StatusPill, Tabs } from "@/components/ui/Kit";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Notice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";

type Tab = "all" | OrderStatus;
const tabs: Tab[] = ["all", "pending", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"];

/** The moves the API allows from each status. */
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  pending: ["cancelled"],
  paid: ["processing", "shipped", "refunded"],
  processing: ["shipped", "refunded"],
  shipped: ["delivered", "refunded"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
};

const columns: Column<Order>[] = [
  { key: "id", header: "Order", render: (o) => <span className="font-semibold">{o.orderNumber}</span> },
  { key: "d", header: "Date", render: (o) => fmtDate(o.createdAt) },
  { key: "c", header: "Customer", render: (o) => <div><p>{o.shippingAddress.name}</p><p className="text-xs text-muted">{o.shippingAddress.city}</p></div> },
  { key: "t", header: "Total", align: "right", render: (o) => <span className="font-semibold">{inr(o.total)}</span> },
  { key: "s", header: "Status", render: (o) => <StatusPill status={o.status} /> },
];

export default function AdminOrders() {
  const [tab, setTab] = useState<Tab>("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number | null>(null);
  const list = useApi<Order[]>("/admin/orders", { status: tab === "all" ? undefined : tab, page, limit: 20 });

  return (
    <>
      <PageHeader title="Orders" subtitle="Update status and add tracking." />
      <Card pad={false}>
        <div className="px-5 pt-4">
          <Tabs<Tab> value={tab} onChange={(t) => { setTab(t); setPage(1); }} tabs={tabs.map((t) => ({ id: t, label: t }))} />
        </div>
        {list.error ? (
          <Notice error={list.error} onRetry={list.reload} />
        ) : !list.data || list.loading ? (
          <Notice />
        ) : (
          <DataTable rows={list.data} columns={columns} pageSize={20} rowKey={(o) => String(o.id)} onRowClick={(o) => setSelected(o.id)} emptyTitle="No orders" emptyMessage="Nothing in this tab yet." />
        )}
        <Pager meta={list.meta} onPage={setPage} />
      </Card>
      {selected !== null && <OrderPanel key={selected} id={selected} onClose={() => setSelected(null)} onChanged={list.reload} />}
    </>
  );
}

function OrderPanel({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged: () => void }) {
  const notify = useUI((s) => s.notify);
  const { data: order, error, reload } = useApi<Order>(`/admin/orders/${id}`);
  const [ship, setShip] = useState({ carrier: "", trackingNo: "" });
  const [confirm, setConfirm] = useState<OrderStatus | null>(null);

  const move = async (status: OrderStatus) => {
    try {
      await api(`/admin/orders/${id}/status`, { method: "PATCH", body: status === "shipped" ? { status, ...ship } : { status } });
      notify(`Order is now ${status}`);
      reload();
      onChanged();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const next = order ? NEXT[order.status] : [];

  return (
    <>
      <Modal open onClose={onClose} side title={order ? `Order ${order.orderNumber}` : "Order"}>
        {error ? (
          <Notice error={error} onRetry={reload} />
        ) : !order ? (
          <Notice />
        ) : (
          <>
            <StatusPill status={order.status} />
            <OrderSummary order={order} />
            {next.includes("shipped") && (
              <div className="mt-5 grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
                <FormField label="Carrier"><Input value={ship.carrier} onChange={(e) => setShip({ ...ship, carrier: e.target.value })} /></FormField>
                <FormField label="Tracking number"><Input value={ship.trackingNo} onChange={(e) => setShip({ ...ship, trackingNo: e.target.value })} /></FormField>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              {next.map((s) => {
                const danger = s === "cancelled" || s === "refunded";
                const needsTracking = s === "shipped" && !(ship.carrier.trim() && ship.trackingNo.trim());
                return (
                  <Button key={s} variant={danger ? "danger" : "primary"} disabled={needsTracking} onClick={() => (danger ? setConfirm(s) : move(s))}>
                    Mark {s}
                  </Button>
                );
              })}
            </div>
          </>
        )}
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        danger
        confirmLabel="Yes"
        title={`Mark this order ${confirm}?`}
        message={
          confirm === "refunded"
            ? `This only records the refund. Return the money in the Razorpay dashboard. ${
                order && (order.status === "shipped" || order.status === "delivered")
                  ? "The stock is NOT given back, because the piece has already shipped. Adjust the stock by hand if it comes back."
                  : "The stock is given back."
              }`
            : "The stock is given back."
        }
        onConfirm={() => { if (confirm) move(confirm); }}
      />
    </>
  );
}
