// Razorpay checkout. Card details are typed into Razorpay's window and never reach our servers.
import { api } from "./api";
import type { Order } from "./types";

interface PaymentStart {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
}
interface RazorpayResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadCheckout() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Could not load the payment window"));
    };
    document.body.appendChild(script);
  });
}

/** Resolves with true once the API has verified the payment, false if the buyer closed the window. */
export async function payForOrder(order: Order, email: string): Promise<boolean> {
  const start = await api<PaymentStart>(`/orders/${order.id}/pay`, { method: "POST" });
  await loadCheckout();

  return new Promise((resolve, reject) => {
    new window.Razorpay!({
      key: start.keyId,
      order_id: start.razorpayOrderId,
      amount: start.amount,
      currency: start.currency,
      name: "Enlivana",
      description: order.orderNumber,
      prefill: { name: order.shippingAddress.name, contact: order.shippingAddress.phone, email },
      handler: (result: RazorpayResult) => {
        // Only the three values the API accepts
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = result;
        api("/payments/verify", { method: "POST", body: { razorpay_order_id, razorpay_payment_id, razorpay_signature } }).then(() => resolve(true), reject);
      },
      modal: { ondismiss: () => resolve(false) },
    }).open();
  });
}
