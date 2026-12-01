"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Address } from "@/lib/types";
import { useUI } from "@/store/ui";
import { Button, FormField, Input } from "@/components/ui/Kit";

const fields = [
  ["name", "Full name", true],
  ["phone", "Phone", true],
  ["line1", "Address line 1", true],
  ["line2", "Address line 2 (optional)", false],
  ["city", "City", true],
  ["state", "State", true],
  ["pincode", "PIN code", true],
] as const;

export const addressLines = (a: Address) => [a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`, a.phone].filter(Boolean).join(", ");

/** Adds a new address, or edits one when `address` is given. */
export function AddressForm({ address, onSaved, onCancel }: { address?: Address; onSaved: (a: Address) => void; onCancel?: () => void }) {
  const notify = useUI((s) => s.notify);
  const [f, setF] = useState(() => Object.fromEntries(fields.map(([k]) => [k, address?.[k] ?? ""])) as Record<(typeof fields)[number][0], string>);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const saved = await api<Address>(address ? `/me/addresses/${address.id}` : "/me/addresses", { method: address ? "PATCH" : "POST", body: f });
      notify("Address saved");
      onSaved(saved);
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="grid gap-4 border border-line p-4 sm:grid-cols-2">
      {fields.map(([key, label, required]) => (
        <FormField key={key} label={label}>
          <Input required={required} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
        </FormField>
      ))}
      {error && <p role="alert" className="text-xs text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save address"}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
