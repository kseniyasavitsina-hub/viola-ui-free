"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * tab-bar + tab-item — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): tab-bar 106:11 · tab-item 106:10 (4)
 *
 * Figma: 🧩 Tabs › tab-bar, tab-item
 *   tab-item state=active|default|hover|disabled → the item whose value === value; real :hover; option.disabled
 *   active: body/strong in accent/primary with a 2 px accent underline (inside)
 *   default: body/default in text/nav-inactive · hover: text/secondary · disabled: text/muted at 60%
 *   tab-bar: 24 px gap, 1 px border/default line along the bottom
 *
 * Keyboard: arrow keys move and select, Home/End jump to the ends (WAI-ARIA tabs, automatic activation).
 */

export type TabOption<V extends string = string> = { value: V; label: React.ReactNode; disabled?: boolean };

export type TabBarProps<V extends string = string> = {
  options: TabOption<V>[];
  value: V;
  onValueChange: (value: V) => void;
  "aria-label": string;
  /** id prefix used to link tabs to their panels: `${idBase}-tab-${value}` / `${idBase}-panel-${value}` */
  idBase?: string;
  className?: string;
  /** Docs only: show this tab in its hover look. */
  forceHover?: V;
};

/**
 * Where a scrolling tab row should sit so `el` is fully visible: keep `from` (snapped back to a tab start) if the tab
 * fits there, otherwise move by whole tabs — to the tab itself when it's off to the left, or to the first tab from
 * which everything up to it fits when it's off to the right. Never half a label on the left.
 */
function placeFor(row: HTMLElement, el: HTMLElement, els: HTMLElement[], from: number) {
  const base = row.getBoundingClientRect().left - row.scrollLeft;
  const left = (b: HTMLElement) => b.getBoundingClientRect().left - base;
  const starts = els.map(left);
  let pos = [...starts].reverse().find((x) => x <= from + 4) ?? 0;
  const l = left(el), r = l + el.offsetWidth, w = row.clientWidth;
  if (l < pos) pos = l;
  else if (r > pos + w) pos = starts.find((x) => r - x <= w) ?? l;
  return Math.round(pos);
}

export function TabBar<V extends string = string>({
  options, value: current, onValueChange: change, idBase, className, forceHover, ...aria
}: TabBarProps<V>) {
  // Tabs that navigate (section tabs) only get their new value once the next page renders. Show the chosen tab as
  // selected straight away, so the underline moves on tap, not when the route finishes loading.
  const [pending, setPending] = React.useState<V | null>(null);
  React.useEffect(() => setPending(null), [current]);
  const value = pending ?? current;
  const onValueChange = (v: V) => {
    if (v !== current) {
      setPending(v);
      // decide where the row should sit for the tapped tab now, with this row's geometry, and save it: the next page's
      // tab bar restores exactly that, so the row doesn't move between the two pages
      const row = refs.current[0]?.parentElement, el = refs.current[options.findIndex((o) => o.value === v)];
      if (row && el) {
        const target = placeFor(row, el, refs.current.filter(Boolean) as HTMLButtonElement[], row.scrollLeft);
        const max = row.scrollWidth - row.clientWidth; if (target > max) row.style.paddingRight = `${target - max}px`;
        row.scrollLeft = target; // move this row now, to where the next page's row will be
        try { sessionStorage.setItem(`viola-tabs-scroll:${aria["aria-label"] ?? ""}`, String(target)); } catch {}
      }
    }
    change(v);
  };
  const auto = React.useId();
  const base = idBase ?? auto;
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const pos = enabled.indexOf(i);
    let next: number | undefined;
    if (e.key === "ArrowRight") next = enabled[(pos + 1) % enabled.length];
    else if (e.key === "ArrowLeft") next = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (e.key === "Home") next = enabled[0];
    else if (e.key === "End") next = enabled[enabled.length - 1];
    if (next === undefined) return;
    e.preventDefault();
    onValueChange(options[next].value);
    refs.current[next]?.focus();
  }

  // On narrow screens the row scrolls sideways. The row keeps its scroll position from page to page (per tab bar), so
  // it doesn't jump; it only moves when the active tab would be cut off, and then by whole tabs — never half a label.
  // It scrolls inside the row only, never the page.
  const key = `viola-tabs-scroll:${aria["aria-label"] ?? ""}`;
  // Before paint, so a new page never shows the row at the start for a frame and then jumps.
  React.useLayoutEffect(() => {
    // the old page's bar, already showing the tapped tab: leave it where it is
    if (pending !== null && pending === current) return;
    const els = refs.current.filter(Boolean) as HTMLButtonElement[];
    const row = els[0]?.parentElement, el = refs.current[options.findIndex((o) => o.value === current)];
    if (!row || !el) return;
    row.style.paddingRight = "";
    if (row.scrollWidth <= row.clientWidth) return;
    let from = 0; try { from = Number(sessionStorage.getItem(key)) || 0; } catch {}
    const target = placeFor(row, el, els, from);
    const max = row.scrollWidth - row.clientWidth;
    if (target > max) row.style.paddingRight = `${target - max}px`;
    row.scrollLeft = target;
    try { sessionStorage.setItem(key, String(target)); } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, options.map((o) => o.value).join("|"), key]);

  return (
    <div
      role="tablist"
      aria-label={aria["aria-label"]}
      onScroll={(e) => { try { sessionStorage.setItem(key, String(e.currentTarget.scrollLeft)); } catch {} }}
      className={cn("flex min-w-0 max-w-full items-end gap-6 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--border-default)] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-[3px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border-default", className)}
    >
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            id={`${base}-tab-${o.value}`}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={`${base}-panel-${o.value}`}
            tabIndex={active ? 0 : -1}
            disabled={o.disabled}
            data-state={active ? "active" : forceHover === o.value ? "hover" : undefined}
            // no focus-on-press: the browser would scroll a half-visible tab into view on press, then the next page
            // would place the row again — a visible jump. Keyboard focus still works.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex h-[30px] shrink-0 cursor-pointer items-start whitespace-nowrap pb-[10px] outline-none transition-colors",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-primary",
              active
                ? "text-body-strong text-accent-primary shadow-[inset_0_-2px_0_var(--accent-primary)]"
                : "text-body-default text-text-nav-inactive hover:text-text-secondary data-[state=hover]:text-text-secondary",
              "disabled:pointer-events-none disabled:text-text-muted disabled:opacity-60",
            )}
          >
            {/* the bold label's width is reserved, so selecting a tab never shifts the others (or the row's scroll) */}
            <span className="grid">
              <span aria-hidden className="invisible col-start-1 row-start-1 text-body-strong">{o.label}</span>
              <span className="col-start-1 row-start-1 text-center">{o.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Wrap each tab's content so it is labelled by its tab. Render only the active one. */
export function TabPanel({ idBase, value, children, className }: { idBase: string; value: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="tabpanel" id={`${idBase}-panel-${value}`} aria-labelledby={`${idBase}-tab-${value}`} tabIndex={0} className={className}>
      {children}
    </div>
  );
}
