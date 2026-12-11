"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { fmtDate } from "@/lib/format";
import type { UserAccount } from "@/lib/types";
import { useUI } from "@/store/ui";
import { PageHeader } from "@/components/dashboard/Shell";
import { Avatar, Badge, Button, Card, ConfirmDialog, FormField, Input, Modal, PasswordInput, SearchInput, StatusPill, Tabs } from "@/components/ui/Kit";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Notice } from "@/components/ui/Notice";
import { Pager } from "@/components/ui/Pager";

type RoleTab = "all" | UserAccount["role"];
const tabs: { id: RoleTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "seller", label: "Sellers" },
  { id: "buyer", label: "Buyers" },
  { id: "admin", label: "Admins" },
];

export default function AdminUsers() {
  const notify = useUI((s) => s.notify);
  const [role, setRole] = useState<RoleTab>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<UserAccount | "new" | null>(null);
  const [target, setTarget] = useState<UserAccount | null>(null);
  const list = useApi<UserAccount[]>("/admin/users", { role: role === "all" ? undefined : role, q: q.trim(), page, limit: 20 });
  const to = target?.status === "blocked" ? "active" : "blocked";

  const toggle = async () => {
    if (!target) return;
    try {
      await api(`/admin/users/${target.id}/status`, { method: "PATCH", body: { status: to } });
      notify(to === "blocked" ? "User blocked" : "User unblocked");
      list.reload();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const columns: Column<UserAccount>[] = [
    { key: "n", header: "User", render: (u) => <div className="flex items-center gap-3"><Avatar name={u.name} /><div><p className="font-semibold">{u.name}</p><p className="text-xs text-muted">{u.email}</p></div></div> },
    { key: "r", header: "Role", render: (u) => <Badge tone={u.role === "buyer" ? "neutral" : "plum"}>{u.role}</Badge> },
    { key: "p", header: "Phone", render: (u) => u.phone ?? "—" },
    { key: "j", header: "Joined", render: (u) => fmtDate(u.createdAt) },
    { key: "s", header: "Status", render: (u) => <StatusPill status={u.status} /> },
    {
      key: "x",
      header: "",
      align: "right",
      // Admin accounts are managed on the server only
      render: (u) =>
        u.role === "admin" ? null : (
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setEditing(u)}>Edit</Button>
            <Button size="sm" variant={u.status === "blocked" ? "outline" : "danger"} onClick={() => setTarget(u)}>{u.status === "blocked" ? "Unblock" : "Block"}</Button>
          </div>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Users" subtitle="Buyers register themselves. Sellers are added here." actions={<Button icon="plus" onClick={() => setEditing("new")}>Add seller</Button>} />
      <Card pad={false}>
        <div className="px-4 pt-4">
          <Tabs tabs={tabs} value={role} onChange={(v) => { setRole(v); setPage(1); }} />
        </div>
        <div className="max-w-sm p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name or email" />
        </div>
        {list.error ? (
          <Notice error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <Notice />
        ) : (
          <DataTable rows={list.data} columns={columns} pageSize={20} rowKey={(u) => String(u.id)} emptyTitle="No users" />
        )}
        <Pager meta={list.meta} onPage={setPage} />
      </Card>
      {editing && <UserModal user={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSaved={list.reload} />}
      <ConfirmDialog
        open={!!target}
        onClose={() => setTarget(null)}
        danger={to === "blocked"}
        title={to === "blocked" ? "Block this user?" : "Unblock this user?"}
        confirmLabel={to === "blocked" ? "Block" : "Unblock"}
        message={to === "blocked" ? `${target?.name} will be signed out and cannot sign in.` : `${target?.name} will be able to sign in again.`}
        onConfirm={toggle}
      />
    </>
  );
}

/** Adds a seller, or edits an existing seller or buyer. */
function UserModal({ user, onClose, onSaved }: { user?: UserAccount; onClose: () => void; onSaved: () => void }) {
  const notify = useUI((s) => s.notify);
  const [f, setF] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [key]: e.target.value });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      // Empty optional fields are left out; the API does not accept empty text
      const body = { name: f.name, phone: f.phone.trim() || undefined, password: f.password || undefined };
      if (user) await api(`/admin/users/${user.id}`, { method: "PATCH", body });
      else await api("/admin/users", { method: "POST", body: { ...body, email: f.email.trim() } });
      notify(user ? "User saved" : "Seller added");
      onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={user ? `Edit ${user.role}` : "Add seller"}>
      <form onSubmit={save} className="space-y-4">
        <FormField label="Name"><Input required value={f.name} onChange={set("name")} autoComplete="off" /></FormField>
        <FormField label="Email" hint={user ? "The email cannot be changed" : "The seller signs in with this"}>
          <Input type="email" required disabled={!!user} value={f.email} onChange={set("email")} autoComplete="off" />
        </FormField>
        <FormField label="Phone (optional)"><Input value={f.phone} onChange={set("phone")} autoComplete="off" /></FormField>
        {(!user || user.role === "seller") && (
          <FormField label={user ? "New password (optional)" : "Temporary password"} hint="At least 10 characters. Give it to the seller privately; they can change it under My account.">
            <PasswordInput required={!user} minLength={10} value={f.password} onChange={set("password")} autoComplete="new-password" />
          </FormField>
        )}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{user ? "Save" : "Add seller"}</Button>
        </div>
      </form>
    </Modal>
  );
}
