"use client";
import Link from "next/link";
import { use, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useRequireUser } from "@/lib/useRequireUser";
import { payForOrder } from "@/lib/payment";
import { fmtDate, inr } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";
import { OrderSummary } from "@/components/account/OrderSummary";
import { Button, ConfirmDialog, StatusPill } from "@/components/ui/Kit";
import { Notice } from "@/components/ui/Notice";

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const user = useRequireUser();
  const notify = useUI((s) => s.notify);
  const { data: order, error, reload } = useApi<Order>(user ? `/orders/${encodeURIComponent(id)}` : null);
  const [busy, setBusy] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (error) return <Notice error={error} onRetry={reload} />;
  if (!order || !user) return <Notice />;

  const run = async (work: () => Promise<string>) => {
    setBusy(true);
    try {
      notify(await work());
    } catch (err) {
      notify(errorMessage(err), "error");
    }
    setBusy(false);
    reload();
    useCart.getState().load();
  };
  const pay = async () => ((await payForOrder(order, user.email)) ? "Payment received. Thank you!" : "Payment not completed");
  const cancel = async () => {
    await api(`/orders/${order.id}/cancel`, { method: "POST" });
    return "Order cancelled";
  };

  return (
    <div className="container-x max-w-3xl py-10">
      <Link href="/orders" className="text-xs text-muted hover:text-plum">← My orders</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-ink pb-5">
        <h1 className="font-display text-4xl">Order {order.orderNumber}</h1>
        <StatusPill status={order.status} />
      </div>
      <p className="mt-3 text-sm text-muted">Placed on {fmtDate(order.createdAt)}</p>

      <OrderSummary order={order} />

      {order.status === "pending" && (
        <div className="mt-6 border border-line p-4">
          <p className="text-sm">This order is not paid yet. Unpaid orders are cancelled after 30 minutes.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button disabled={busy} onClick={() => run(pay)}>Pay {inr(order.total)}</Button>
            <Button variant="danger" disabled={busy} onClick={() => setCancelling(true)}>Cancel order</Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        danger
        title="Cancel this order?"
        confirmLabel="Cancel order"
        message={`${order.orderNumber} will be cancelled.`}
        onConfirm={() => run(cancel)}
      />
    </div>
  );
}
