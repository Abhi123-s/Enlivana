import type { Metadata } from "next";
import { DashboardShell, type NavGroup } from "@/components/dashboard/Shell";

export const metadata: Metadata = { title: "Admin console · Enlivana" };

// Sellers, payouts, coupons, reviews and settings return to this menu when their API exists
const nav: NavGroup[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: "home" }] },
  {
    title: "Shop",
    items: [
      { href: "/admin/products", label: "Artworks", icon: "image" },
      { href: "/admin/categories", label: "Art forms", icon: "layers" },
      { href: "/admin/orders", label: "Orders", icon: "orders" },
      { href: "/admin/customers", label: "Customers", icon: "users" },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/users", label: "Users", icon: "users" },
      { href: "/admin/audit", label: "Audit log", icon: "shield" },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell title="Admin console" nav={nav}>
      {children}
    </DashboardShell>
  );
}
