"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";

/** Root route: the home page is open to everyone; a signed-in admin goes to the console. */
export function RootGate({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (isAdmin) router.replace("/admin");
  }, [isAdmin, router]);

  // Visitors see the page at once, without waiting to hear whether they have a session
  if (isAdmin) return null;
  return <>{children}</>;
}
