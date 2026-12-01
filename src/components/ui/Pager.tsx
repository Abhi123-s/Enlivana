import type { Meta } from "@/lib/api";

/** Page buttons for lists the API sends one page at a time. */
export function Pager({ meta, onPage }: { meta?: Meta; onPage: (page: number) => void }) {
  if (!meta || meta.total <= meta.limit) return null;
  const pages = Math.ceil(meta.total / meta.limit);
  const button = "border border-line px-3 py-1.5 hover:bg-sand disabled:opacity-30";
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted">
      <span>{meta.total} in total</span>
      <div className="flex items-center gap-2">
        <button className={button} disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</button>
        <span className="font-semibold text-ink">{meta.page} / {pages}</span>
        <button className={button} disabled={meta.page >= pages} onClick={() => onPage(meta.page + 1)}>Next</button>
      </div>
    </div>
  );
}
