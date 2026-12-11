"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/store/auth";
import { errorMessage } from "@/lib/api";
import { Field } from "@/components/shop/LoginForm";

/** Sign in only: admin accounts are created on the server, never here. */
export function AdminLoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, ready, adminLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Only ever continue to a page inside the admin console
  const next = params.get("next");
  const target = next && /^\/admin(\/(?!login)|$)/.test(next) ? next : "/admin";
  const isAdmin = ready && user?.role === "admin";

  useEffect(() => {
    if (isAdmin) router.replace(target);
  }, [isAdmin, router, target]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError("Enter your email and password");
    setError("");
    setBusy(true);
    try {
      await adminLogin(email.trim(), password); // the effect above then opens the console
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-plum-deep px-4 py-8">
      <form onSubmit={submit} noValidate className="w-full max-w-md bg-white p-6 shadow-xl sm:p-9">
        <p className="eyebrow">Enlivana</p>
        <h1 className="font-display mt-1 text-4xl">Admin sign in</h1>

        <div className="mt-6 space-y-4">
          <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
          <Field label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
        </div>

        <button disabled={busy} className="btn-primary mt-6 w-full disabled:opacity-60">{busy ? "Please wait…" : "Sign in"}</button>
        {error && <p role="alert" className="mt-4 text-center text-sm text-red-600">{error}</p>}
        <p className="mt-4 text-center text-xs">
          <Link href="/" className="text-muted underline hover:text-plum">Back to the shop</Link>
        </p>
      </form>
    </main>
  );
}
