"use client";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ArtForm } from "@/lib/types";
import { useUI } from "@/store/ui";
import { PageHeader } from "@/components/dashboard/Shell";
import { Button, Card, FormField, Input, Modal, Textarea } from "@/components/ui/Kit";
import { Notice } from "@/components/ui/Notice";

export default function AdminArtForms() {
  const list = useApi<ArtForm[]>("/admin/art-forms");
  const [editing, setEditing] = useState<ArtForm | "new" | null>(null);

  return (
    <>
      <PageHeader title="Art forms" subtitle="The traditions artworks are listed under." actions={<Button icon="plus" onClick={() => setEditing("new")}>New art form</Button>} />
      <Card pad={false}>
        {list.error ? (
          <Notice error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <Notice />
        ) : list.data.length === 0 ? (
          <Notice>No art forms yet. Add one before adding artworks.</Notice>
        ) : (
          <ul>
            {list.data.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4 border-t border-line/70 px-5 py-4 first:border-t-0">
                <div className="min-w-0">
                  <p className="font-display text-xl">{a.name} <span className="font-sans text-xs text-muted">{a.state}</span></p>
                  <p className="truncate text-sm text-muted">{a.description}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setEditing(a)}>Edit</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editing && <ArtFormModal artForm={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSaved={list.reload} />}
    </>
  );
}

function ArtFormModal({ artForm, onClose, onSaved }: { artForm?: ArtForm; onClose: () => void; onSaved: () => void }) {
  const notify = useUI((s) => s.notify);
  const [f, setF] = useState({ name: artForm?.name ?? "", state: artForm?.state ?? "", description: artForm?.description ?? "" });
  const [error, setError] = useState("");

  const save = async () => {
    try {
      // Empty optional fields are left out; the API does not accept empty text
      const body = { name: f.name, state: f.state.trim() || undefined, description: f.description.trim() || undefined };
      await api(artForm ? `/admin/art-forms/${artForm.id}` : "/admin/art-forms", { method: artForm ? "PATCH" : "POST", body });
      notify("Art form saved");
      onSaved();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <Modal open onClose={onClose} title={artForm ? "Edit art form" : "New art form"} footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></>}>
      <div className="space-y-4">
        <FormField label="Name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></FormField>
        <FormField label="State"><Input value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })} /></FormField>
        <FormField label="Description"><Textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></FormField>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  );
}
