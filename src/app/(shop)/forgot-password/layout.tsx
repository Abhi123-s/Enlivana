import type { Metadata } from "next";
import type { ReactNode } from "react";

// The page itself is a client component, which cannot export metadata, so the title lives here
export const metadata: Metadata = { title: "Forgot password · Enlivana" };

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
