"use client";
import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";
import { LoginForm } from "@/components/shop/LoginForm";

/** Root route: login until signed in; then the buyer's home, or the admin console. */
export function RootGate({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (isAdmin) router.replace("/admin");
  }, [isAdmin, router]);

  if (!ready || isAdmin) return null;
  if (!user) {
    return (
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    );
  }
  return <>{children}</>;
}
