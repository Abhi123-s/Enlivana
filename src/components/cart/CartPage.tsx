"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Address, Order } from "@/lib/types";
import { payForOrder } from "@/lib/payment";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { FREE_SHIPPING_ABOVE, GIFT_WRAP_PRICE } from "@/lib/format";
import { addressLines, AddressForm } from "@/components/account/AddressForm";
import { ArtImage } from "@/components/ui/ArtImage";
import { Notice } from "@/components/ui/Notice";
import { Price } from "@/components/ui/Price";

export function CartPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const notify = useUI((s) => s.notify);
  const { cart, busy, setQty, remove, setGiftWrap, load } = useCart();
  const addresses = useApi<Address[]>(user ? "/me/addresses" : null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [placing, setPlacing] = useState(false);

  const addressId = chosen ?? addresses.data?.[0]?.id ?? null; // the default address comes first
  // One key per checkout, so a double click makes one order. A changed cart or address gets a new key.
  const signature = JSON.stringify([addressId, cart?.items.map((i) => [i.artworkId, i.qty, i.giftWrap])]);
  const idempotencyKey = useMemo(() => (signature ? crypto.randomUUID() : ""), [signature]);

  const placeOrder = async () => {
    if (!addressId || !user) return;
    setPlacing(true);
    let order: Order;
    try {
      order = await api<Order>("/orders", { method: "POST", body: { addressId, idempotencyKey } });
    } catch (err) {
      notify(errorMessage(err), "error");
      setPlacing(false);
      load();
      // An unpaid order with a payment already started must be paid or cancelled first: take the buyer to it
      if (err instanceof ApiError && err.code === "PENDING_ORDER_EXISTS") {
        const orderId = (err.details as unknown as { orderId?: number } | undefined)?.orderId;
        if (orderId) router.push(`/orders/${orderId}`);
      }
      return;
    }
    // The order now exists; whatever happens to the payment, it can be retried from its page
    try {
      const paid = await payForOrder(order, user.email);
      notify(paid ? "Payment received. Thank you!" : "Order saved. You can pay from the order page");
    } catch (err) {
      notify(errorMessage(err), "error");
    }
    await load();
    router.push(`/orders/${order.id}`);
  };

  if (!ready || !cart) {
    if (!ready) return <Notice>Loading cart…</Notice>;
    return (
      <div className="container-x py-16 text-center">
        <Notice>Loading cart…</Notice>
        <button onClick={load} className="text-sm text-plum underline">Try again</button>
      </div>
    );
  }

  const giftWrap = cart.items.some((i) => i.giftWrap);

  return (
    <div className="container-x py-10 md:py-14">
      <h1 className="font-display border-b border-ink pb-5 text-4xl md:text-5xl">Your cart</h1>

      {cart.items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl">Your cart is empty</p>
          <p className="mt-2 text-muted">Find something to love in our collections.</p>
          <Link href="/collections" className="btn-primary mt-8">Browse collections</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
          <div>
            <ul className="divide-y divide-line border-b border-line">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-6 sm:gap-6">
                  <Link href={`/products/${item.handle}`} className="block aspect-[3/4] w-24 shrink-0 overflow-hidden sm:w-32">
                    <ArtImage url={item.image} alt={item.title} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div className="min-w-0">
                        <Link href={`/products/${item.handle}`} className="font-display block truncate text-xl">{item.title}</Link>
                        <p className="mt-1 text-xs text-muted">{item.fulfilment === "ready-to-ship" ? "Ready to ship" : "Made to order"}</p>
                        {!item.available && <p className="mt-1 text-xs text-red-600">No longer available in this quantity</p>}
                      </div>
                      <Price paise={item.price * item.qty} className="font-semibold" />
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center border border-line">
                        <button disabled={busy} className="px-3 py-1.5" aria-label="Decrease quantity" onClick={() => setQty(item.id, item.qty - 1)}>−</button>
                        <span className="w-8 text-center text-sm">{item.qty}</span>
                        <button disabled={busy} className="px-3 py-1.5" aria-label="Increase quantity" onClick={() => setQty(item.id, item.qty + 1)}>+</button>
                      </div>
                      <button disabled={busy} className="text-xs text-muted underline hover:text-plum" onClick={() => remove(item.id)}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {user && <section className="mt-8">
              <h2 className="eyebrow border-b border-line pb-3">Delivery address</h2>
              {addresses.error && <Notice error={addresses.error} onRetry={addresses.reload} />}
              <div className="mt-4 space-y-3">
                {addresses.data?.map((a) => (
                  <label key={a.id} className={`flex cursor-pointer gap-3 border p-4 text-sm ${a.id === addressId ? "border-plum" : "border-line"}`}>
                    <input type="radio" name="address" checked={a.id === addressId} onChange={() => setChosen(a.id)} className="accent-plum" />
                    <span>
                      <span className="font-semibold">{a.name}</span>
                      <span className="block text-muted">{addressLines(a)}</span>
                    </span>
                  </label>
                ))}
                {adding || addresses.data?.length === 0 ? (
                  <AddressForm
                    onSaved={(a) => {
                      setChosen(a.id);
                      setAdding(false);
                      addresses.reload();
                    }}
                    onCancel={addresses.data?.length ? () => setAdding(false) : undefined}
                  />
                ) : (
                  <button className="text-sm text-plum underline" onClick={() => setAdding(true)}>Add another address</button>
                )}
              </div>
            </section>}
          </div>

          <aside className="h-fit border border-ink p-6 lg:sticky lg:top-40">
            <p className="eyebrow border-b border-line pb-3">Order summary</p>
            <label className="mt-5 flex cursor-pointer items-center gap-3 bg-sand px-3 py-3 text-sm">
              <input type="checkbox" checked={giftWrap} disabled={busy} onChange={(e) => setGiftWrap(e.target.checked)} className="accent-plum" />
              <span>Gift wrap · <Price paise={GIFT_WRAP_PRICE} className="font-semibold" /></span>
            </label>

            <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd><Price paise={cart.subtotal} /></dd></div>
              {cart.giftWrap > 0 && <div className="flex justify-between"><dt className="text-muted">Gift wrap</dt><dd><Price paise={cart.giftWrap} /></dd></div>}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd>{cart.shipping === 0 ? <span className="text-emerald-700">Free</span> : <Price paise={cart.shipping} />}</dd>
              </div>
              {cart.shipping > 0 && <p className="text-xs text-muted">Free shipping above <Price paise={FREE_SHIPPING_ABOVE} />.</p>}
              <div className="flex justify-between border-t border-ink pt-4 text-base font-semibold">
                <dt>Total</dt>
                <dd><Price paise={cart.total} /></dd>
              </div>
            </dl>

            {user ? (
              <>
                <button className="btn-primary mt-6 w-full disabled:opacity-50" disabled={placing || busy || !addressId} onClick={placeOrder}>
                  {placing ? "Please wait…" : "Place order and pay"}
                </button>
                <p className="mt-3 text-center text-[11px] text-muted">
                  {addressId ? "You are charged in Indian rupees through Razorpay." : "Add a delivery address to continue."}
                </p>
              </>
            ) : (
              // This is the one place where an account is required
              <>
                <Link href="/login?mode=register&next=/cart" className="btn-primary mt-6 w-full">Register to checkout</Link>
                <p className="mt-3 text-center text-xs text-muted">
                  Already have an account? <Link href="/login?next=/cart" className="text-plum underline">Sign in</Link>
                </p>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
