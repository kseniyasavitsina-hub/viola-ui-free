"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Info, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Tooltip } from "./tooltip";

/**
 * table + table/cell — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): table/cell 132:804 (54 variants)
 *
 * Figma: 🧩 Table › table/cell (type × alignment=left|center|right; header extras: tooltip, sort, filter)
 *   Figma builds tables as vertical columns of cells; in code it's a real <table>, one column definition per Figma column.
 *
 *   header: 40 px, bg/surface-subtle, caption/table-header (uppercase) in text/muted, 16 px side padding, 4 px gap,
 *           12 px info / sort icons in icon/muted
 *   body:   56 px, 16 px side padding, 1 px border/subtle bottom hairline (none under the last row)
 *   Screens use denser rows too (38–48 px) → `rowHeight`.
 *
 * Cell types → helpers below: text → <CellNumber> (number/table, tabular) or plain text,
 *   text-2row → <CellTwoRow>, status → <CellStatus>, icon-text / flag-text → <CellIconText>,
 *   badge / tag / chart / chart-bar / button / actions / checkbox / input → put the component itself in the cell.
 *
 * Money and percentages right-aligned in number/table; P&L coloured only by sign (<CellNumber pnl>).
 */

export type SortDirection = "asc" | "desc";

export type TableColumn<Row> = {
  key: string;
  header: React.ReactNode;
  /** Text alignment. Numbers are right-aligned. */
  align?: "left" | "center" | "right";
  /** Fixed column width in px (Figma column width). Leave one column without a width to take the rest. */
  width?: number;
  cell: (row: Row, index: number) => React.ReactNode;
  sortable?: boolean;
  /** Tooltip text on an info icon next to the header (Figma `tooltip`). */
  info?: string;
};

export type TableProps<Row> = {
  columns: TableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row, index: number) => string;
  /** Accessible name for the table. Shown visually only if you pass `captionVisible`. */
  caption: string;
  captionVisible?: boolean;
  rowHeight?: number;
  headerHeight?: number;
  /** Keep the header for screen readers only (lists such as a watchlist). */
  hideHeader?: boolean;
  /** Fixed layout: columns keep their widths and long text truncates (cards with a set width). */
  fixed?: boolean;
  /** "visible" lets row menus spill out of the table (use when the table fits its card). Default "auto" scrolls wide tables. */
  overflow?: "auto" | "visible";
  sort?: { key: string; direction: SortDirection };
  onSortChange?: (sort: { key: string; direction: SortDirection }) => void;
  onRowClick?: (row: Row) => void;
  /** Row to mark (accent subtle fill), e.g. one Viola AI highlighted. */
  activeKey?: string | null;
  className?: string;
};

const alignCls = { left: "text-left", center: "text-center", right: "text-right" } as const;
const justifyCls = { left: "justify-start", center: "justify-center", right: "justify-end" } as const;

export function Table<Row>({
  columns, rows, rowKey, caption, captionVisible, rowHeight = 56, headerHeight = 40, hideHeader, fixed, overflow = "auto", sort, onSortChange, onRowClick, activeKey, className,
}: TableProps<Row>) {
  return (
    <div className={cn("relative w-full", overflow === "auto" && "overflow-x-auto", className)}>
      <table className={cn("w-full border-collapse", fixed && "table-fixed")}>
        <caption className={captionVisible ? "px-4 pb-3 text-left text-title-card text-text-primary" : "sr-only"}>{caption}</caption>
        <colgroup>
          {columns.map((c) => <col key={c.key} style={c.width ? { width: c.width } : undefined} />)}
        </colgroup>
        <thead className={hideHeader ? "sr-only" : undefined}>
          <tr className="bg-bg-surface-subtle" style={{ height: headerHeight }}>
            {columns.map((c) => {
              const align = c.align ?? "left";
              const active = sort?.key === c.key;
              const SortIcon = !active ? ArrowUpDown : sort!.direction === "asc" ? ArrowUp : ArrowDown;
              const info = c.info && (
                <Tooltip content={c.info} position="bottom">
                  <button type="button" aria-label={c.info} className="inline-flex rounded-full text-icon-muted outline-none hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary">
                    <Info size={12} aria-hidden />
                  </button>
                </Tooltip>
              );
              const sortable = c.sortable && onSortChange;
              const label = (
                <span className={cn("inline-flex items-center gap-1", justifyCls[align])}>
                  {c.header}
                  {!sortable && info}
                  {c.sortable && <SortIcon size={12} className={active ? "text-text-secondary" : "text-icon-muted"} aria-hidden />}
                </span>
              );
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (sort!.direction === "asc" ? "ascending" : "descending") : undefined}
                  className={cn("whitespace-nowrap px-4 text-caption-table-header text-text-muted", alignCls[align])}
                >
                  {sortable ? (
                    // the info button sits beside the sort button, never inside it
                    <span className={cn("inline-flex w-full items-center gap-1", justifyCls[align])}>
                    <button
                      type="button"
                      onClick={() => onSortChange({ key: c.key, direction: active && sort!.direction === "desc" ? "asc" : "desc" })}
                      className={cn("inline-flex rounded-xs uppercase outline-none hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary", justifyCls[align])}
                    >
                      {label}
                    </button>
                    {info}
                    </span>
                  ) : label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={rowKey(row, i)}
              style={{ height: rowHeight }}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                i < rows.length - 1 && "border-b border-border-subtle",
                onRowClick && "cursor-pointer transition-colors hover:bg-bg-hover",
                activeKey != null && rowKey(row, i) === activeKey && "bg-accent-primary-subtle hover:bg-accent-primary-subtle",
              )}
              data-active={activeKey != null && rowKey(row, i) === activeKey ? "" : undefined}
            >
              {columns.map((c) => (
                <td key={c.key} className={cn("px-4 align-middle text-body-small text-text-primary", alignCls[c.align ?? "left"])}>
                  {c.cell(row, i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- cell helpers (table/cell types) ---------- */

/** type=text with a figure: number/table, tabular. `pnl` colours by sign (P&L only) and adds a + to gains. */
export function CellNumber({ value, pnl, className }: { value: string | number; pnl?: boolean; className?: string }) {
  const s = String(value);
  const negative = /^[−-]/.test(s);
  const zero = /^[+]?0(\.0+)?%?$/.test(s.replace(/[€$,\s]/g, ""));
  const text = pnl && !negative && !zero && !s.startsWith("+") ? `+${s}` : s.replace(/^-/, "−");
  return (
    <span className={cn("whitespace-nowrap text-number-table tnum", pnl && !zero ? (negative ? "text-semantic-negative" : "text-semantic-positive") : "text-text-primary", className)}>
      {text}
    </span>
  );
}

/** type=text-2row: body/emphasis over caption/default muted, 1 px apart. */
export function CellTwoRow({ title, subtitle, icon: Icon, leading }: { title: React.ReactNode; subtitle?: React.ReactNode; icon?: LucideIcon; leading?: React.ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center gap-[10px] text-left">
      {leading}
      {Icon && <Icon size={16} className="shrink-0 text-icon-muted" aria-hidden />}
      <span className="flex min-w-0 flex-col gap-px">
        <span className="truncate text-body-emphasis text-text-primary">{title}</span>
        {subtitle && <span className="truncate text-caption-default text-text-muted">{subtitle}</span>}
      </span>
    </span>
  );
}

/** type=status: a 6 px dot and body/small text. Never green or red — those mean money moved. */
export function CellStatus({ children, tone = "accent" }: { children: React.ReactNode; tone?: "accent" | "warning" | "muted" | "donut-1" | "donut-2" | "donut-3" | "donut-4" | "donut-5" }) {
  const dot = {
    accent: "bg-accent-primary", warning: "bg-semantic-warning", muted: "bg-icon-muted",
    "donut-1": "bg-chart-donut-1", "donut-2": "bg-chart-donut-2", "donut-3": "bg-chart-donut-3", "donut-4": "bg-chart-donut-4", "donut-5": "bg-chart-donut-5",
  }[tone];
  return (
    <span className="inline-flex items-center gap-2 text-body-small text-text-primary">
      <span className={cn("size-[6px] shrink-0 rounded-full", dot)} aria-hidden />
      {children}
    </span>
  );
}

/** type=icon-text / flag-text: a 20 px icon or a 22 × 16 flag, 10 px gap, body/small. */
export function CellIconText({ icon: Icon, leading, children }: { icon?: LucideIcon; leading?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-[10px] text-body-small text-text-primary">
      {Icon && <Icon size={20} className="shrink-0 text-icon-muted" aria-hidden />}
      {leading}
      {children}
    </span>
  );
}
