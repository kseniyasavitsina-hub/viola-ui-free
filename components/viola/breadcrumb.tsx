import * as React from "react";
import Link from "next/link";
import { ChevronRight, MoreHorizontal, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * breadcrumb + breadcrumb-item — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): breadcrumb 2319:101 (4) · breadcrumb-item 2319:17 (3)
 *
 * Figma: 🧩 Breadcrumb › breadcrumb (levels=2|3|4|collapsed), breadcrumb-item (state=default|hover|current)
 *   item: 22 px, 2/6 padding (first item has no left padding), r6, optional 14 px icon
 *   default body/small-regular text/secondary · hover bg/hover + text/primary · current body/small text/primary
 *   separator: 12 px chevron-right in icon/muted, 2 px gap
 *   levels=collapsed: first › … › current, with the middle behind a ghost xs "more" button
 *
 * The first line of every page: it lines up with the page title.
 */

export type Crumb = { label: string; href?: string; icon?: LucideIcon };

export type BreadcrumbProps = {
  items: Crumb[];
  /** Collapse to first › … › last when there are more items than this (Figma levels=collapsed). Default 4. */
  maxItems?: number;
  /** Called when the collapsed "more" button is pressed (open a menu of the hidden levels). */
  onExpand?: () => void;
  className?: string;
};

export function Breadcrumb({ items, maxItems = 4, onExpand, className }: BreadcrumbProps) {
  const collapsed = items.length > maxItems;
  const shown: (Crumb | "more")[] = collapsed ? [items[0], "more", items[items.length - 1]] : items;

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex items-center gap-[2px]">
        {shown.map((c, i) => {
          const last = i === shown.length - 1;
          return (
            <li key={i} className="flex items-center gap-[2px]">
              {c === "more" ? (
                <button
                  type="button"
                  aria-label={`Show ${items.length - 2} more levels`}
                  onClick={onExpand}
                  className="inline-flex size-[22px] items-center justify-center rounded-sm text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary"
                >
                  <MoreHorizontal size={14} aria-hidden />
                </button>
              ) : (
                <CrumbItem crumb={c} current={last} first={i === 0} />
              )}
              {!last && <ChevronRight size={12} className="shrink-0 text-icon-muted" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function CrumbItem({ crumb, current, first }: { crumb: Crumb; current: boolean; first: boolean }) {
  const Icon = crumb.icon;
  const cls = cn(
    "inline-flex h-[22px] items-center gap-[6px] rounded-sm py-[2px] pr-[6px] outline-none transition-colors",
    first ? "pl-0" : "pl-[6px]",
    current ? "text-body-small text-text-primary" : "text-body-small-regular text-text-secondary hover:bg-bg-hover hover:text-text-primary",
    "focus-visible:outline-2 focus-visible:outline-accent-primary",
  );
  const inner = (
    <>
      {Icon && <Icon size={14} aria-hidden />}
      {crumb.label}
    </>
  );
  if (current) return <span aria-current="page" className={cls}>{inner}</span>;
  return crumb.href ? <Link href={crumb.href} className={cls}>{inner}</Link> : <span className={cls}>{inner}</span>;
}
