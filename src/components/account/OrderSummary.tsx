import { inr } from "@/lib/format";
import type { Order } from "@/lib/types";
import { addressLines } from "./AddressForm";

/** Items, charges, shipment and address of one order (used by buyers and admins). */
export function OrderSummary({ order }: { order: Order }) {
  const shipped = order.items?.find((i) => i.trackingNo);
  const row = (label: string, value: number, bold = false) => (
    <li className={`flex justify-between gap-4 py-3 text-sm ${bold ? "font-semibold" : ""}`}>
      <span>{label}</span>
      <span>{inr(value)}</span>
    </li>
  );
  return (
    <div className="mt-5 space-y-5">
      <ul className="divide-y divide-line border-y border-line">
        {order.items?.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-3 text-sm">
            <span>{i.title} <span className="text-muted">×{i.qty}</span></span>
            <span>{inr(i.price * i.qty)}</span>
          </li>
        ))}
        {order.giftWrapFee > 0 && row("Gift wrap", order.giftWrapFee)}
        {row("Shipping", order.shipping)}
        {row("Total", order.total, true)}
      </ul>
      {shipped && (
        <p className="text-sm"><span className="eyebrow block">Shipment</span>{shipped.carrier} · {shipped.trackingNo}</p>
      )}
      <p className="text-sm">
        <span className="eyebrow block">Delivery to</span>
        {order.shippingAddress.name}, {addressLines(order.shippingAddress)}
      </p>
    </div>
  );
}
