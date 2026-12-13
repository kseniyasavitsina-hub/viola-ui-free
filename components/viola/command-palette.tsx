"use client";

import * as React from "react";
import { Sparkle, Search, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * command-palette + command-palette/result-row — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): command-palette 115:597 · command-palette/result-row 115:561 (3)
 *
 * Figma: 📊 Command Palette (⌘K) › command-palette, command-palette/result-row (state=default|hover|active)
 *   640 px, bg/surface, 1 px border/default, r12, over the 4 px overlay/backdrop-blur
 *   input row 60 px: 20 px search icon · query in subheading/stat · ESC key cap
 *   results grouped (group label caption/strong, uppercase, text/muted); row 55 px, 12 px padding, r8:
 *     icon 16 · title body/emphasis · meta caption/default text/muted · ↵ shown on the active row
 *     hover bg/hover · active accent/primary-subtle with the title in accent/primary
 *   footer bg/surface-subtle: "↑↓ navigate · ↵ select · esc close" in caption/medium
 *
 * Keyboard: ⌘K / Ctrl+K opens (useCommandPaletteShortcut), ↑↓ move, ↵ runs, Esc closes.
 */

export type CommandItem = { id: string; title: string; meta?: string; icon: LucideIcon; onSelect: () => void };
export type CommandGroup = { label: string; items: CommandItem[] };

export type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandGroup[];
  /** Filter yourself (server search, fuzzy match…) or leave the default title/meta match. */
  filter?: (item: CommandItem, query: string) => boolean;
  placeholder?: string;
  /** Docs only: render inline instead of as an overlay. */
  inline?: boolean;
  defaultQuery?: string;
  /** "See all results" in the footer (opens a results page for the query). */
  onSeeAll?: (query: string) => void;
  /** "Ask the copilot about …" row under the results while there's a query. */
  onAsk?: (query: string) => void;
};

const defaultFilter = (it: CommandItem, q: string) => (it.title + " " + (it.meta ?? "")).toLowerCase().includes(q.trim().toLowerCase());

export function useCommandPaletteShortcut(setOpen: (fn: (o: boolean) => boolean) => void) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
}

export function CommandPalette({ open, onOpenChange, groups, filter = defaultFilter, placeholder = "Search instruments, pages and actions", inline, defaultQuery = "", onSeeAll, onAsk }: CommandPaletteProps) {
  const [query, setQuery] = React.useState(defaultQuery);
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();

  const visible = React.useMemo(
    () => groups.map((g) => ({ ...g, items: query ? g.items.filter((it) => filter(it, query)) : g.items })).filter((g) => g.items.length),
    [groups, query, filter],
  );
  const flat = visible.flatMap((g) => g.items);

  React.useEffect(() => { setActive(0); }, [query]);
  React.useEffect(() => { if (open && !inline) inputRef.current?.focus(); }, [open, inline]);

  if (!open) return null;

  const run = (it?: CommandItem) => { if (!it) return; it.onSelect(); onOpenChange(false); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, flat.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); run(flat[active]); }
    else if (e.key === "Escape") { e.preventDefault(); onOpenChange(false); }
  };

  let index = -1;
  const panel = (
    <div
      role="dialog"
      aria-modal={!inline || undefined}
      aria-label="Command palette"
      onKeyDown={onKeyDown}
      className="flex w-[640px] max-w-full flex-col overflow-hidden rounded-xl border border-border-default bg-bg-surface shadow-floating"
    >
      <div className="flex h-[60px] items-center gap-3 border-b border-border-subtle pl-5 pr-4">
        <Search size={20} className="shrink-0 text-icon-muted" aria-hidden />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={flat[active] ? `${listId}-${flat[active].id}` : undefined}
          aria-label="Search"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-subheading-stat text-text-primary outline-none placeholder:text-text-muted"
        />
        <kbd className="rounded-xs bg-bg-surface-subtle px-2 py-[3px] font-[inherit] text-caption-medium text-text-muted">ESC</kbd>
      </div>
      <div id={listId} role="listbox" aria-label="Results" className="flex max-h-[360px] flex-col overflow-y-auto pb-2 pt-1">
        {visible.length === 0 && (
          <p className="px-3 py-6 text-center text-body-small-regular text-text-muted">No results for “{query}”. Try a ticker, a page or an action.</p>
        )}
        {visible.map((g) => (
          <div key={g.label} role="group" aria-label={g.label}>
            <div className="px-5 pb-[6px] pt-3 text-caption-strong uppercase text-text-muted">{g.label}</div>
            {g.items.map((it) => {
              index++;
              const i = index;
              const isActive = i === active;
              const Icon = it.icon;
              return (
                <div
                  key={it.id}
                  id={`${listId}-${it.id}`}
                  role="option"
                  aria-selected={isActive}
                  onMouseMove={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => run(it)}
                  className={cn("flex h-[55px] cursor-pointer items-center gap-3 px-5", isActive ? "bg-accent-primary-subtle" : "hover:bg-bg-hover")}
                >
                  <Icon size={16} className={isActive ? "text-accent-primary" : "text-icon-muted"} aria-hidden />
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className={cn("truncate text-body-emphasis", isActive ? "text-accent-primary" : "text-text-primary")}>{it.title}</span>
                    {it.meta && <span className="truncate text-caption-default tnum text-text-muted">{it.meta}</span>}
                  </span>
                  <span className={cn("text-number-table", isActive ? "text-accent-primary" : "opacity-0")} aria-hidden>↵</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {onAsk && query.trim() && (
        <button type="button" onClick={() => { onOpenChange(false); onAsk(query.trim()); }} className="flex cursor-pointer items-center gap-3 border-t border-border-subtle bg-accent-primary-subtle px-5 py-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-accent-primary">
          <Sparkle size={16} className="shrink-0 text-accent-primary" aria-hidden />
          <span className="flex flex-col"><span className="text-label-strong text-text-link">Ask the copilot about “{query.trim()}”</span><span className="text-caption-default text-text-secondary">AI-generated answers from your holdings and Viola market data. Not investment advice.</span></span>
        </button>
      )}
      <div className="flex h-[38px] items-center gap-4 bg-bg-surface-subtle px-5 text-caption-medium text-text-muted">
        <span>↑↓ navigate</span><span>↵ select</span><span>esc close</span>
        {onSeeAll && query.trim() && <button type="button" onClick={() => { onOpenChange(false); onSeeAll(query.trim()); }} className="ml-auto cursor-pointer rounded-sm text-label-strong text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">See all results →</button>}
      </div>
    </div>
  );

  if (inline) return panel;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-bg-page/50 pt-[12vh] backdrop-blur-[var(--blur-backdrop-blur)]" onMouseDown={(e) => e.target === e.currentTarget && onOpenChange(false)}>
      {panel}
    </div>
  );
}
