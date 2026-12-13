"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Menu, Search, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { LogoMark } from "./logo-mark";

/**
 * mobile-nav + mobile-nav/item — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): mobile-nav 2347:350 (2) · mobile-nav/item 2347:180 (4)
 *
 * Figma: 📊 Sidebar › mobile-nav (state=closed|open), mobile-nav/item (state=default|active|sub|sub-active)
 *   open: the 311 px drawer plus a scrim that fills the rest of the screen, full height (any phone width)
 *   closed: 375 × 53 bar, bg/surface, border/subtle line below; 28 px logo mark + "Viola"; ghost sm menu button
 *   open: 311 px panel (bg/surface) + 64 px scrim strip with a ghost sm close button
 *   item: 44 px, 12 padding, 12 px gap, r8; icon 16 + body/default text/nav-inactive
 *         active accent/primary-subtle + body/strong accent/primary; sub: 40 px left inset, no icon;
 *         sub-active: accent/primary text; optional count badge; chevron on items with children
 */

export type MobileNavItem = { value: string; label: string; icon?: LucideIcon; badge?: number; children?: { value: string; label: string }[] };

export type MobileNavProps = {
  items: MobileNavItem[];
  value: string;
  onValueChange?: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  footer?: React.ReactNode;
  /** Items pinned to the bottom of the open menu, above the footer (Support, Settings). */
  secondary?: MobileNavItem[];
  /** Shows a search field at the top of the open menu. */
  onSearch?: () => void;
  className?: string;
};

export function MobileNav({ items, value, onValueChange, open, onOpenChange, footer, secondary, onSearch, className }: MobileNavProps) {
  // Every section starts collapsed each time the menu opens; the current one is still marked active.
  const [expanded, setExpanded] = React.useState<string | null>(null);
  React.useEffect(() => { if (open) setExpanded(null); }, [open]);
  const panelId = React.useId();

  const bar = (
    <div className="flex h-[53px] w-full items-center justify-between border-b border-border-subtle bg-bg-surface px-4">
      <span className="flex items-center gap-2">
        <span className="inline-flex size-[28px] items-center justify-center rounded-md bg-accent-primary text-text-on-accent" aria-hidden><LogoMark size={16} /></span>
        <span className="text-title-brand text-text-primary">Viola</span>
      </span>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(true)}
        className="inline-flex size-[28px] items-center justify-center rounded-md text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary"
      >
        <Menu size={16} aria-hidden />
      </button>
    </div>
  );

  return (
    <div className={cn("relative w-full max-w-full", className)}>
      {bar}
      {open && (
        <div className="fixed inset-0 z-40 flex h-dvh" role="dialog" aria-modal="true" aria-label="Menu" id={panelId}>
          <div className="flex w-[311px] max-w-[calc(100%-64px)] shrink-0 flex-col justify-between overflow-y-auto bg-bg-surface px-4 pb-4 pt-3">
            <div className="flex flex-col gap-4">
            <span className="flex h-[28px] items-center gap-2">
              <span className="inline-flex size-[28px] items-center justify-center rounded-md bg-accent-primary text-text-on-accent" aria-hidden><LogoMark size={16} /></span>
              <span className="text-title-brand text-text-primary">Viola</span>
            </span>
            {onSearch && (
              <button type="button" onClick={() => { onOpenChange(false); onSearch(); }} className="flex h-[32px] items-center gap-2 rounded-lg border border-border-default bg-bg-surface px-3 text-left text-body-small-regular text-text-muted outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-accent-primary">
                <Search size={14} className="text-icon-muted" aria-hidden />Search
              </button>
            )}
            <nav aria-label="Main" className="flex flex-col gap-1">
              {items.map((it) => {
                const active = it.value === value || it.children?.some((c) => c.value === value);
                const isOpen = expanded === it.value;
                const Icon = it.icon;
                return (
                  <div key={it.value} className="flex flex-col gap-1">
                    <button
                      type="button"
                      aria-current={it.value === value ? "page" : undefined}
                      aria-expanded={it.children ? isOpen : undefined}
                      onClick={() => (it.children ? setExpanded(isOpen ? null : it.value) : (onValueChange?.(it.value), onOpenChange(false)))}
                      className={cn(
                        "flex h-[44px] items-center gap-3 rounded-md px-3 text-left outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-primary",
                        active ? "bg-accent-primary-subtle text-accent-primary" : "text-text-nav-inactive hover:bg-bg-hover",
                      )}
                    >
                      {Icon && <Icon size={16} className={active ? "text-accent-primary" : "text-icon-muted"} aria-hidden />}
                      <span className={cn("flex-1", active ? "text-body-strong" : "text-body-default")}>{it.label}</span>
                      {it.badge !== undefined && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-accent-primary-border bg-accent-primary-subtle px-[5px] text-caption-medium tnum text-accent-primary">{it.badge}</span>
                      )}
                      {it.children && (isOpen ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} className="text-icon-muted" aria-hidden />)}
                    </button>
                    {it.children && isOpen && it.children.map((c) => {
                      const subActive = c.value === value;
                      return (
                        <button
                          key={c.value}
                          type="button"
                          aria-current={subActive ? "page" : undefined}
                          onClick={() => { onValueChange?.(c.value); onOpenChange(false); }}
                          className={cn(
                            "flex h-[44px] items-center rounded-md pl-[40px] pr-3 text-left text-body-default outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-primary",
                            subActive ? "text-accent-primary" : "text-text-nav-inactive",
                          )}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
            </div>
            <div className="flex flex-col gap-1 pt-6">
              {secondary?.map((it) => {
                const Icon = it.icon;
                const active = it.value === value;
                return (
                  <button key={it.value} type="button" aria-current={active ? "page" : undefined} onClick={() => { onValueChange?.(it.value); onOpenChange(false); }}
                    className={cn("flex h-[44px] items-center gap-3 rounded-md px-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-primary", active ? "bg-accent-primary-subtle text-accent-primary" : "text-text-nav-inactive hover:bg-bg-hover")}>
                    {Icon && <Icon size={16} className={active ? "text-accent-primary" : "text-icon-muted"} aria-hidden />}
                    <span className={active ? "text-body-strong" : "text-body-default"}>{it.label}</span>
                  </button>
                );
              })}
              {footer && <div className="pt-3">{footer}</div>}
            </div>
          </div>
          <div className="flex min-w-[64px] flex-1 flex-col items-center bg-bg-page/80 py-3 backdrop-blur-[2px]" onClick={() => onOpenChange(false)}>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => onOpenChange(false)}
              className="inline-flex size-[28px] items-center justify-center rounded-md text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
