"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { Button, FormField, Input } from "@/components/ui/Kit";

/** Opened from the reset link, which carries a one-time token. */
function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api("/auth/reset-password", { method: "POST", body: { token, password } });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (done) return <p className="mt-4 text-sm" role="status">Password changed. <Link href="/login" className="text-plum underline">Sign in</Link></p>;
  if (!token) return <p className="mt-4 text-sm">This link is incomplete. <Link href="/forgot-password" className="text-plum underline">Ask for a new one</Link></p>;
  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <FormField label="New password" hint="At least 10 characters" error={error}>
        <Input type="password" required minLength={10} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </FormField>
      <Button type="submit">Set new password</Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-4xl">Reset password</h1>
      <Suspense fallback={null}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
