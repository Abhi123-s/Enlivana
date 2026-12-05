"use client";
import { useEffect } from "react";
import { useUI, type Toast } from "@/store/ui";
import { Icon } from "./Icon";

const look = {
  success: { bar: "border-l-emerald-600", icon: "check" as const, tint: "text-emerald-600", ms: 3500 },
  error: { bar: "border-l-red-600", icon: "alert" as const, tint: "text-red-600", ms: 6000 },
  info: { bar: "border-l-plum", icon: "bell" as const, tint: "text-plum", ms: 3500 },
};

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useUI((s) => s.dismissToast);
  const l = look[toast.type];

  useEffect(() => {
    const t = setTimeout(() => dismiss(toast.id), l.ms);
    return () => clearTimeout(t);
  }, [toast.id, l.ms, dismiss]);

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={`toast-in pointer-events-auto flex w-full items-start gap-3 border border-line border-l-4 ${l.bar} bg-white px-4 py-3 text-sm text-ink shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]`}
    >
      <Icon name={l.icon} size={18} className={`mt-px ${l.tint}`} strokeWidth={2} />
      <p className="flex-1 leading-snug">{toast.message}</p>
      <button onClick={() => dismiss(toast.id)} aria-label="Dismiss" className="-mr-1 p-0.5 text-ink/50 hover:text-ink">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-20 z-[90] flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:w-[380px] lg:bottom-6">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
