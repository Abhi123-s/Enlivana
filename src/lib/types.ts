// The shapes the API sends back. All money values are in paise (Rs 1 = 100 paise).

export type Fulfilment = "made-to-order" | "ready-to-ship";
export type ArtworkStatus = "draft" | "live" | "hidden";
export type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";

export interface ArtForm {
  id: number;
  name: string;
  slug: string;
  state: string | null;
  description: string | null;
  image: string | null;
}

export interface ArtworkImage {
  id: number;
  url: string;
  alt: string | null;
  isPrimary: number;
}

export interface Artwork {
  id: number;
  handle: string;
  sku: string;
  title: string;
  medium: string | null;
  width: number | null;
  height: number | null;
  price: number;
  compareAt: number | null;
  fulfilment: Fulfilment;
  makingDays: string | null;
  stock: number;
  state: string | null;
  badge: string | null;
  artForm: string;
  artFormSlug: string;
  image: string | null;
  /** Only on a single artwork */
  description?: string | null;
  images?: ArtworkImage[];
  /** Only for admins */
  status?: ArtworkStatus;
  artFormId?: number;
}

export interface CartItem {
  id: number;
  qty: number;
  giftWrap: boolean;
  artworkId: number;
  handle: string;
  title: string;
  price: number;
  fulfilment: Fulfilment;
  image: string | null;
  available: boolean;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  giftWrap: number;
  total: number;
}

export interface Address {
  id: number;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface OrderItem {
  id: number;
  artworkId: number;
  title: string;
  price: number;
  qty: number;
  trackingNo: string | null;
  carrier: string | null;
}

export interface Order {
  id: number;
  userId: number;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  giftWrap: boolean;
  giftWrapFee: number;
  shippingAddress: Address;
  createdAt: string;
  /** Only on a single order */
  items?: OrderItem[];
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  status: "active" | "blocked";
  createdAt: string;
}

export interface AuditLog {
  id: number;
  userId: number | null;
  role: string;
  action: string;
  statusCode: number | null;
  entity: string | null;
  entityId: number | null;
  ip: string | null;
  createdAt: string;
}

export interface Profile {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "buyer" | "seller" | "admin";
}

export interface UserAccount extends Profile {
  status: "active" | "blocked";
  createdAt: string;
}
