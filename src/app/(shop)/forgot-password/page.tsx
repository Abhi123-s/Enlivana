"use client";
import Link from "next/link";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { Button, FormField, Input } from "@/components/ui/Kit";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      setMessage((await api<{ message: string }>("/auth/forgot-password", { method: "POST", body: { email } })).message);
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  };

  return (
    <div className="container-x max-w-md py-16">
      <h1 className="font-display text-4xl">Forgot password</h1>
      {message ? (
        <p className="mt-4 text-sm" role="status">{message}.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <FormField label="Email" error={error}><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></FormField>
          <Button type="submit" disabled={busy}>Send reset link</Button>
        </form>
      )}
      <Link href="/login" className="mt-6 inline-block text-sm text-plum underline">Back to sign in</Link>
    </div>
  );
}
