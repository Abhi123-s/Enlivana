import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "Seller portal · Enlivana" };

export default function SellerPage() {
  return (
    <div className="container-x max-w-xl py-20 text-center">
      <ComingSoon title="Seller portal" phase={3} />
      <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-plum">
        <Link href="/account" className="underline">My account and password</Link>
        <Link href="/collections" className="underline">Visit the shop</Link>
      </div>
    </div>
  );
}
