"use client";
import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Icon, type IconName } from "./Icon";

/* ---------- Buttons ---------- */
type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md";
  icon?: IconName;
};
export function Button({ variant = "primary", size = "md", icon, className = "", children, ...rest }: BtnProps) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold uppercase tracking-[0.14em] transition disabled:cursor-not-allowed disabled:opacity-50";
  const sz = size === "sm" ? "h-8 px-3 text-[10.5px]" : "h-10 px-5 text-[11.5px]";
  const v = {
    primary: "border border-plum-deep bg-plum-deep text-white hover:border-plum hover:bg-plum",
    outline: "border border-ink/30 bg-white text-ink hover:border-ink hover:bg-ink hover:text-white",
    ghost: "text-ink/80 hover:bg-sand/60",
    danger: "border border-red-600 bg-white text-red-700 hover:bg-red-600 hover:text-white",
  }[variant];
  return (
    <button className={`${base} ${sz} ${v} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={15} />}
      {children}
    </button>
  );
}

/* ---------- Badges ---------- */
const tones = {
  neutral: "bg-ink/[0.06] text-ink/75",
  plum: "bg-plum/10 text-plum-deep",
  green: "bg-emerald-50 text-emerald-800",
  amber: "bg-amber-50 text-amber-800",
  red: "bg-red-50 text-red-700",
  blue: "bg-sky-50 text-sky-800",
} as const;
export type Tone = keyof typeof tones;

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider ${tones[tone]}`}>{children}</span>;
}

const statusTone: Record<string, Tone> = {
  hidden: "neutral", blocked: "red", live: "green", approved: "green", active: "green", delivered: "green", paid: "green", published: "green",
  pending: "amber", processing: "amber", "in review": "amber", draft: "neutral",
  shipped: "blue", "in transit": "blue", scheduled: "blue",
  rejected: "red", suspended: "red", cancelled: "red", refunded: "red", flagged: "red", expired: "neutral",
};
export function StatusPill({ status }: { status: string }) {
  return (
    <Badge tone={statusTone[status.toLowerCase()] ?? "neutral"}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </Badge>
  );
}

/* ---------- Cards ---------- */
export function Card({ children, className = "", pad = true }: { children: React.ReactNode; className?: string; pad?: boolean }) {
  return <div className={`border border-line bg-white shadow-[0_8px_30px_-22px_rgba(60,20,70,0.35)] ${pad ? "p-5" : ""} ${className}`}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="font-display text-xl leading-tight">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, delta, icon, hint, href, children }: { label: string; value: string; delta?: number; icon: IconName; hint?: string; href?: string; children?: React.ReactNode }) {
  const card = (
    <Card className={`relative overflow-hidden ${href ? "transition hover:-translate-y-0.5 hover:shadow-md" : ""}`}>
      <div className="flex items-start justify-between">
        <p className="eyebrow !text-muted">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center bg-sand text-plum-deep"><Icon name={icon} size={16} /></span>
      </div>
      <p className="font-display lining-nums mt-2 text-[34px] leading-none">{value}</p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {delta !== undefined && (
          <span className={`inline-flex items-center gap-0.5 font-semibold ${delta >= 0 ? "text-emerald-700" : "text-red-600"}`}>
            <Icon name={delta >= 0 ? "arrowUp" : "arrowDown"} size={12} strokeWidth={2.2} />
            {Math.abs(delta)}%
          </span>
        )}
        {hint && <span className="text-muted">{hint}</span>}
      </div>
      {children && <div className="mt-3">{children}</div>}
    </Card>
  );
  return href ? <Link href={href} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-plum">{card}</Link> : card;
}

/* ---------- Form controls ---------- */
const control = "w-full border border-line bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-ink/35 focus:border-plum focus:ring-2 focus:ring-plum/15 disabled:bg-ink/[0.04]";

export function FormField({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow !text-ink/70">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${control} ${props.className ?? ""}`} />;
}
/** A password box with an eye button to show or hide what was typed. */
export function PasswordInput(props: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={shown ? "text" : "password"} className={`${control} pr-10 ${props.className ?? ""}`} />
      <button
        type="button"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink/50 hover:text-ink"
      >
        <Icon name={shown ? "eyeOff" : "eye"} size={18} />
      </button>
    </div>
  );
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={`${control} resize-y ${props.className ?? ""}`} />;
}
export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${control} ${props.className ?? ""}`}>{children}</select>;
}

export function SearchInput({ value, onChange, placeholder = "Search…" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${control} !py-2 pl-9`} />
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-plum" : "bg-ink/20"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

/* ---------- Tabs ---------- */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 pb-3 text-[11.5px] font-semibold uppercase tracking-widest transition ${value === t.id ? "border-plum text-plum" : "border-transparent text-muted hover:text-ink"}`}>
          {t.label}
          {t.count !== undefined && <span className={`px-1.5 py-px text-[10px] ${value === t.id ? "bg-plum text-white" : "bg-ink/[0.07] text-ink/70"}`}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Modal / Drawer ---------- */
export function Modal({ open, onClose, title, children, footer, side = false, width = "max-w-lg" }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; side?: boolean; width?: string }) {
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className={`fixed inset-0 z-[80] flex ${side ? "justify-end" : "items-center justify-center p-4"}`}>
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby={id} className={`relative flex max-h-full w-full flex-col bg-white shadow-2xl ${side ? "max-w-md" : width}`}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id={id} className="font-display text-2xl">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="p-1 hover:bg-sand"><Icon name="close" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-line bg-[#faf8f5] px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = "Confirm", danger = false }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; confirmLabel?: string; danger?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width="max-w-md" footer={<>
      <Button variant="outline" onClick={onClose}>Cancel</Button>
      <Button variant={danger ? "danger" : "primary"} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
    </>}>
      <p className="text-sm leading-relaxed text-ink/80">{message}</p>
    </Modal>
  );
}

/* ---------- Misc ---------- */
export function EmptyState({ icon = "box", title, message, action }: { icon?: IconName; title: string; message: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center bg-sand text-plum-deep"><Icon name={icon} size={24} /></span>
      <h3 className="font-display mt-4 text-2xl">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span style={{ width: size, height: size, fontSize: size * 0.36 }} className="inline-flex shrink-0 items-center justify-center rounded-full bg-plum-deep font-semibold text-white">
      {initials}
    </span>
  );
}

export function Progress({ value, tone = "plum" }: { value: number; tone?: "plum" | "amber" | "red" }) {
  const c = { plum: "bg-plum", amber: "bg-amber-500", red: "bg-red-500" }[tone];
  return (
    <div className="h-1.5 w-full bg-ink/10" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full ${c}`} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex text-gold" aria-label={`${n} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={14} className={i <= n ? "fill-current" : "text-ink/20"} />)}
    </span>
  );
}
