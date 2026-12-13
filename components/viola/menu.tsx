"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Check, ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Menu — Viola UI
 *
 * Figma: the row menu on the Portfolio dashboard (row-menu · VWCE): a floating list of actions for one row.
 *   bg/surface, 1 px border/default, r10, shadow/floating, 6 px top/bottom padding, no side padding
 *   item 34 px, 16 px side padding, 10 px gap, square; hover bg/hover runs edge to edge
 *   16 px icon in icon/nav + body/small text/primary
 *   separator: 1 px border/subtle
 * Opens under its trigger, aligned to the end (above it when there's no room below). It's positioned on the page
 * (fixed), so a scrolling table or card never clips it; scrolling or resizing closes it.
 * Arrow keys move, Escape and outside clicks close it.
 */

/** `checked` marks the current choice (e.g. the watchlist shown) with an accent check and menuitemradio semantics. */
/** `children` makes the row expand in place (chevron) to show sub-items, e.g. each dashboard example. */
export type MenuEntry = { label: string; icon?: LucideIcon; meta?: string; checked?: boolean; onSelect: () => void; children?: { label: string; onSelect: () => void }[] } | "separator";

export function Menu({ trigger, items, align = "end", width = 248, block }: {
  trigger: (props: { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "menu" }) => React.ReactNode;
  items: MenuEntry[]; align?: "start" | "end"; width?: number;
  /** The trigger fills its container (e.g. a sidebar account row). */
  block?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [pos, setPos] = React.useState<React.CSSProperties>({});
  const ref = React.useRef<HTMLSpanElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const place = React.useCallback(() => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const h = list.current?.offsetHeight ?? 0;
    const below = window.innerHeight - r.bottom;
    const maxHeight = window.innerHeight - 16, hh = Math.min(h, maxHeight);
    // Below if it fits, else above, else pinned to the top and scrolling (long menus like Demo states).
    const top = below >= hh + 12 ? r.bottom + 4 : r.top >= hh + 12 ? r.top - hh - 4 : 8;
    const left = align === "end" ? Math.max(8, r.right - width) : Math.min(r.left, window.innerWidth - width - 8);
    setPos({ top, left, width, maxHeight });
  }, [align, width]);
  React.useLayoutEffect(() => { if (open) place(); else setExpanded(null); }, [open, expanded, place]);
  React.useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!list.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("scroll", close, true); window.addEventListener("resize", close);
    return () => { window.removeEventListener("scroll", close, true); window.removeEventListener("resize", close); };
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLButtonElement>("[role^=menuitem]")?.focus();
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && !list.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const all = [...(list.current?.querySelectorAll<HTMLButtonElement>("[role^=menuitem]") ?? [])];
        const i = all.indexOf(document.activeElement as HTMLButtonElement);
        all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length]?.focus();
      }
    };
    document.addEventListener("mousedown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <span ref={ref} className={block ? "relative flex w-full" : "relative inline-flex"}>
      {trigger({ onClick: () => setOpen((o) => !o), "aria-expanded": open, "aria-haspopup": "menu" })}
      {open && createPortal(
        <div ref={list} role="menu" style={pos}
          className="fixed z-50 flex flex-col overflow-y-auto overflow-x-hidden rounded-lg border border-border-default bg-bg-surface py-[6px] text-left shadow-floating">
          {items.map((it, i) => it === "separator" ? <div key={i} role="separator" className="my-[6px] h-px bg-border-subtle" /> : it.children ? (
            <React.Fragment key={it.label}>
              <button role="menuitem" type="button" aria-expanded={expanded === it.label} onClick={() => setExpanded((e) => (e === it.label ? null : it.label))}
                className="flex h-[34px] cursor-pointer items-center gap-[10px] px-4 text-left text-body-small text-text-primary outline-none hover:bg-bg-hover focus-visible:bg-bg-hover">
                {it.icon && <it.icon size={16} className="shrink-0 text-icon-nav" aria-hidden />}
                <span className="min-w-0 flex-1 truncate">{it.label}</span>
                <ChevronRight size={16} className={cn("shrink-0 text-icon-nav transition-transform", expanded === it.label && "rotate-90")} aria-hidden />
              </button>
              {expanded === it.label && it.children.map((c) => (
                <button key={c.label} role="menuitem" type="button" onClick={() => { setOpen(false); c.onSelect(); }}
                  className="flex h-[32px] cursor-pointer items-center pl-[42px] pr-4 text-left text-body-small text-text-secondary outline-none hover:bg-bg-hover hover:text-text-primary focus-visible:bg-bg-hover">
                  <span className="min-w-0 flex-1 truncate">{c.label}</span>
                </button>
              ))}
            </React.Fragment>
          ) : (
            <button key={it.label} role={it.checked === undefined ? "menuitem" : "menuitemradio"} aria-checked={it.checked} type="button" onClick={() => { setOpen(false); it.onSelect(); }}
              className="flex h-[34px] cursor-pointer items-center gap-[10px] px-4 text-left text-body-small text-text-primary outline-none hover:bg-bg-hover focus-visible:bg-bg-hover">
              {it.icon && <it.icon size={16} className="shrink-0 text-icon-nav" aria-hidden />}
              <span className="min-w-0 flex-1 truncate">{it.label}</span>
              {it.meta && <span className="text-caption-medium tnum text-text-muted">{it.meta}</span>}
              {it.checked !== undefined && <Check size={16} className={cn("shrink-0 text-accent-primary", !it.checked && "invisible")} aria-hidden />}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </span>
  );
}
