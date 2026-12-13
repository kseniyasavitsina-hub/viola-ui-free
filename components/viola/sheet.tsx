"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ScrollArea } from "./scroll-area";

/**
 * sheet — Viola UI (side panel)
 *
 * Figma: 🖥️ Portfolio › "Portfolio | Recurring | Plan detail" — a 420 px panel on the right edge (every side panel is 420 px: order ticket, Ask Viola default, Dashboard rail), full height, over the
 *   page with the modal backdrop (bg/page 50% + overlay/backdrop-blur 4 px). bg/surface, 1 px border/default on the left,
 *   shadow/floating. Header 20/24: title/card + optional badge, subtitle caption/default text/secondary, 16 px close.
 *   Body scrolls (24 px side padding). Footer 16/24 with border/subtle above: a link-style action on the left,
 *   buttons on the right.
 * Focus moves into the panel and is trapped there; Escape and the backdrop close it.
 *
 * In the starter app the panel doesn't cover the page: when the page has an element with id "viola-side-slot"
 * (StarterShell's right-hand slot), the sheet renders there, next to the page, and the content shifts over —
 * no backdrop, no blur, no focus trap (Escape still closes it). Without the slot it falls back to the overlay above.
 */

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  badge?: React.ReactNode;
  /** Shows a back arrow before the title (a second view inside the same panel, e.g. a position's tax lots). */
  onBack?: () => void;
  subtitle?: React.ReactNode;
  /** Intro paragraph at the top of the body (body/small-regular), for panels that replaced a modal. */
  description?: React.ReactNode;
  children: React.ReactNode;
  footerStart?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
};

export function Sheet({ open, onOpenChange, title, badge, onBack, subtitle, description, children, footerStart, footer, width = 420 }: SheetProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const [slot, setSlot] = React.useState<HTMLElement | null>(null);
  React.useLayoutEffect(() => { setSlot(document.getElementById("viola-side-slot")); }, []);
  const docked = !!slot;
  React.useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () => [...(el?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [])].filter((x) => !x.hasAttribute("disabled"));
    (focusables()[0] ?? el)?.focus();
    const onKey = (e: KeyboardEvent) => {
      // With panels stacked in the side slot, only the one on top (the last child) closes on Escape
      if (e.key === "Escape" && (!docked || el?.parentElement?.lastElementChild === el)) onOpenChange(false);
      if (e.key === "Tab" && !docked) {
        const f = focusables(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [open, onOpenChange, docked]);

  if (!open) return null;
  const panel = (
      <div ref={ref} role="dialog" aria-modal={docked ? undefined : true} aria-labelledby={titleId} tabIndex={-1} style={{ width }}
        className={cn("relative flex h-full max-w-full flex-col border-l border-border-default bg-bg-surface outline-none", !docked && "shadow-floating")}>
        <div className="flex items-start gap-3 px-6 pb-4 pt-5">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              {onBack && (
                <button type="button" onClick={onBack} aria-label="Back" className="-ml-1 inline-flex size-6 items-center justify-center rounded-sm text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary"><ArrowLeft size={16} aria-hidden /></button>
              )}
              <h2 id={titleId} className="text-title-card text-text-primary">{title}</h2>
              {badge}
            </div>
            {subtitle && <p className="text-caption-default text-text-secondary">{subtitle}</p>}
          </div>
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="inline-flex size-6 items-center justify-center rounded-sm text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary">
            <X size={16} aria-hidden />
          </button>
        </div>
        <ScrollArea className="flex-1" viewportClassName="flex flex-col gap-6 px-6 pb-6 [&>*]:min-w-0">
          {description && <p className="text-body-small-regular text-text-secondary">{description}</p>}
          {children}
        </ScrollArea>
        {(footer || footerStart) && (
          <div className="flex items-center gap-[10px] border-t border-border-subtle px-6 py-4">
            <div className="flex-1">{footerStart}</div>
            {footer}
          </div>
        )}
      </div>
  );
  if (slot) return createPortal(panel, slot);
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-bg-page/50 backdrop-blur-[var(--blur-backdrop-blur,4px)]" onClick={() => onOpenChange(false)} aria-hidden />
      {panel}
    </div>
  );
}
