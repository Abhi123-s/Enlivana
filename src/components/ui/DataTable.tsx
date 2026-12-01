"use client";
import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { EmptyState, SearchInput } from "./Kit";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  align?: "left" | "right";
  className?: string;
}

interface Props<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  toolbar?: React.ReactNode;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyMessage?: string;
}

export function DataTable<T>({ rows, columns, rowKey, searchText, searchPlaceholder, toolbar, pageSize = 8, onRowClick, emptyTitle = "Nothing here yet", emptyMessage = "No records match your filters." }: Props<T>) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);

  const data = useMemo(() => {
    let out = rows;
    if (q && searchText) out = out.filter((r) => searchText(r).toLowerCase().includes(q.toLowerCase()));
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col?.sortValue) {
        const sv = col.sortValue;
        out = [...out].sort((a, b) => (sv(a) > sv(b) ? 1 : sv(a) < sv(b) ? -1 : 0) * sort.dir);
      }
    }
    return out;
  }, [rows, q, sort, columns, searchText]);

  const pages = Math.max(1, Math.ceil(data.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const slice = data.slice(cur * pageSize, cur * pageSize + pageSize);

  const toggle = (key: string) => setSort((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }));

  return (
    <div>
      {(searchText || toolbar) && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          {searchText && <div className="w-full sm:w-72"><SearchInput value={q} onChange={(v) => { setQ(v); setPage(0); }} placeholder={searchPlaceholder} /></div>}
          <div className="flex flex-wrap items-center gap-3 sm:ml-auto">{toolbar}</div>
        </div>
      )}
      {data.length === 0 ? (
        <EmptyState icon="search" title={emptyTitle} message={emptyMessage} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#faf8f5]">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className={`whitespace-nowrap border-b border-line px-4 py-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted ${c.align === "right" ? "text-right" : ""}`}>
                    {c.sortValue ? (
                      <button onClick={() => toggle(c.key)} className="inline-flex items-center gap-1 uppercase tracking-[0.16em] hover:text-ink">
                        {c.header}
                        <Icon name={sort?.key === c.key ? (sort.dir === 1 ? "arrowUp" : "arrowDown") : "chevronD"} size={11} className={sort?.key === c.key ? "text-plum" : "opacity-40"} />
                      </button>
                    ) : c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slice.map((r) => (
                <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined} className={`border-b border-line/70 last:border-0 hover:bg-sand/25 ${onRowClick ? "cursor-pointer" : ""}`}>
                  {columns.map((c) => (
                    <td key={c.key} className={`px-4 py-3 align-middle ${c.align === "right" ? "text-right" : ""} ${c.className ?? ""}`}>{c.render(r)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data.length > pageSize && (
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
          <span>Showing {cur * pageSize + 1}–{Math.min(data.length, (cur + 1) * pageSize)} of {data.length}</span>
          <div className="flex items-center gap-1">
            <button disabled={cur === 0} onClick={() => setPage(cur - 1)} aria-label="Previous page" className="p-1.5 hover:bg-sand disabled:opacity-30"><Icon name="chevronL" size={16} /></button>
            <span className="px-2 font-semibold text-ink">{cur + 1} / {pages}</span>
            <button disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} aria-label="Next page" className="p-1.5 hover:bg-sand disabled:opacity-30"><Icon name="chevronR" size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
