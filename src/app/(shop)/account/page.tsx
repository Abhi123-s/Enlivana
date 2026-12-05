"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useRequireUser } from "@/lib/useRequireUser";
import type { Address, Profile } from "@/lib/types";
import { useAuth } from "@/store/auth";
import { useUI } from "@/store/ui";
import { addressLines, AddressForm } from "@/components/account/AddressForm";
import { Badge, Button, FormField, Input, PasswordInput } from "@/components/ui/Kit";
import { Notice } from "@/components/ui/Notice";

/** Runs a change and reports the result in a toast. */
function useRun() {
  const notify = useUI((s) => s.notify);
  return async (work: () => Promise<void>, done: string) => {
    try {
      await work();
      notify(done);
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };
}

export default function AccountPage() {
  const user = useRequireUser();
  const profile = useApi<Profile>(user ? "/me" : null);

  if (!user) return <Notice />;

  return (
    <div className="container-x max-w-3xl space-y-12 py-10">
      <h1 className="font-display border-b border-ink pb-5 text-4xl">My account</h1>
      {profile.error ? <Notice error={profile.error} onRetry={profile.reload} /> : !profile.data ? <Notice /> : <ProfileForm profile={profile.data} />}
      <Addresses />
      <PasswordForm />
    </div>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const run = useRun();
  const setName = useAuth((s) => s.setName);
  const [form, setForm] = useState({ name: profile.name, phone: profile.phone ?? "" });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const saved = await api<Profile>("/me", { method: "PATCH", body: { name: form.name, phone: form.phone || undefined } });
          setName(saved.name);
        }, "Profile saved");
      }}
    >
      <h2 className="eyebrow">Profile · {profile.email}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
        <FormField label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></FormField>
      </div>
      <Button type="submit">Save profile</Button>
    </form>
  );
}

function Addresses() {
  const run = useRun();
  const addresses = useApi<Address[]>("/me/addresses");
  const [editing, setEditing] = useState<Address | "new" | null>(null);

  const makeDefault = (a: Address) =>
    run(async () => {
      await api(`/me/addresses/${a.id}`, { method: "PATCH", body: { isDefault: true } });
      addresses.reload();
    }, "Default address changed");
  const remove = (a: Address) =>
    run(async () => {
      await api(`/me/addresses/${a.id}`, { method: "DELETE" });
      addresses.reload();
    }, "Address deleted");

  return (
    <section className="space-y-3">
      <h2 className="eyebrow">Addresses</h2>
      {addresses.error && <Notice error={addresses.error} onRetry={addresses.reload} />}
      {addresses.data?.map((a) => (
        <div key={a.id} className="flex flex-wrap items-start justify-between gap-3 border border-line p-4 text-sm">
          <div>
            <p className="font-semibold">{a.name} {a.isDefault && <Badge tone="plum">Default</Badge>}</p>
            <p className="text-muted">{addressLines(a)}</p>
          </div>
          <div className="flex gap-2">
            {!a.isDefault && <Button size="sm" variant="ghost" onClick={() => makeDefault(a)}>Make default</Button>}
            <Button size="sm" variant="outline" onClick={() => setEditing(a)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={() => remove(a)}>Delete</Button>
          </div>
        </div>
      ))}
      {editing ? (
        <AddressForm
          key={editing === "new" ? "new" : editing.id}
          address={editing === "new" ? undefined : editing}
          onSaved={() => {
            setEditing(null);
            addresses.reload();
          }}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <Button variant="outline" onClick={() => setEditing("new")}>Add address</Button>
      )}
    </section>
  );
}

function PasswordForm() {
  const changePassword = useAuth((s) => s.changePassword);
  const notify = useUI((s) => s.notify);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [error, setError] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        try {
          await changePassword(pw.current, pw.next);
          setPw({ current: "", next: "" });
          notify("Password changed. Other devices were signed out");
        } catch (err) {
          const message = errorMessage(err);
          setError(message); // shown next to the form
          notify(message, "error"); // and as a pop-up
        }
      }}
    >
      <h2 className="eyebrow">Change password</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Current password" error={error}><PasswordInput required autoComplete="current-password" value={pw.current} onChange={(e) => { setError(""); setPw({ ...pw, current: e.target.value }); }} /></FormField>
        <FormField label="New password" hint="At least 10 characters"><PasswordInput required minLength={10} autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></FormField>
      </div>
      <Button type="submit">Change password</Button>
    </form>
  );
}
