// Display helpers. Every money value passed in is in paise, as the API sends it.

export type Currency = "INR" | "USD" | "GBP" | "SGD" | "AUD" | "CAD";

export const currencies: { code: Currency; symbol: string; rate: number; locale: string }[] = [
  { code: "INR", symbol: "₹", rate: 1, locale: "en-IN" },
  { code: "USD", symbol: "$", rate: 0.012, locale: "en-US" },
  { code: "GBP", symbol: "£", rate: 0.0095, locale: "en-GB" },
  { code: "SGD", symbol: "S$", rate: 0.016, locale: "en-SG" },
  { code: "AUD", symbol: "A$", rate: 0.018, locale: "en-AU" },
  { code: "CAD", symbol: "C$", rate: 0.016, locale: "en-CA" },
];

export function formatPrice(paise: number, code: Currency = "INR") {
  const c = currencies.find((x) => x.code === code) ?? currencies[0];
  return `${c.symbol}${Math.round((paise / 100) * c.rate).toLocaleString(c.locale)}`;
}

/** Always rupees, for orders and the admin console. */
export const inr = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/** Form fields are typed in rupees; the API wants whole paise. */
export const toPaise = (rupees: string | number) => Math.round(Number(rupees) * 100);

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export const savePercent = (price: number, compareAt?: number | null) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

// Shown as hints only; the API works out the real charges. Keep in step with enlivana-api/src/config/shop.js
export const FREE_SHIPPING_ABOVE = 1999 * 100;
export const GIFT_WRAP_PRICE = 299 * 100;
