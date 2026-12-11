// The cart of a visitor who has not registered, kept in this browser.
// Only ids and quantities are saved: names and prices always come from the API.

export interface GuestCart {
  items: { artworkId: number; qty: number }[];
  giftWrap: boolean;
}

const KEY = "enlivana-guest-cart";
const emptyGuestCart = (): GuestCart => ({ items: [], giftWrap: false });

export function readGuestCart(): GuestCart {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as GuestCart | null;
    if (!saved) return emptyGuestCart();
    // Anything can be in the browser's storage, so keep only lines that make sense
    const items = saved.items.filter((i) => Number.isInteger(i.artworkId) && Number.isInteger(i.qty) && i.artworkId > 0 && i.qty > 0);
    return { items: items.map(({ artworkId, qty }) => ({ artworkId, qty })), giftWrap: saved.giftWrap === true };
  } catch {
    return emptyGuestCart();
  }
}

export function saveGuestCart(cart: GuestCart) {
  try {
    if (cart.items.length) localStorage.setItem(KEY, JSON.stringify(cart));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is full or switched off: the cart then lasts only until the page is reloaded
  }
}
