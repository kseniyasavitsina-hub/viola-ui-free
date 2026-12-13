"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * modal — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): modal 168:770 (3 variants)
 *
 * Figma: 🧩 Modal › modal (size=sm|md|lg; closable, buttons, description, content slot)
 *   sm 400 · md 560 · lg 720 wide; bg/surface, 1 px border/default, r12, shadow/floating
 *   header 18/20/18/24, title/card, 16 px close in icon/muted, border/subtle below
 *   body 20/24, 14 px gap, description body/small-regular text/secondary, then your content
 *   footer 16/24, 10 px gap, md buttons (secondary, then primary), right-aligned, border/subtle above
 *   Backdrop: bg/page at 50% + overlay/backdrop-blur (4 px).
 *   Confirmations use md, like the Figma Recurring modals; the destructive button is a primary with the semantic/error fill (never the P&L red).
 */

export type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size?: "sm" | "md" | "lg";
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  /** Footer buttons, in order (secondary first, primary last). */
  footer?: React.ReactNode;
  closable?: boolean;
  /** Docs only: render in place, without the backdrop. */
  inline?: boolean;
};

const widths = { sm: "w-[400px]", md: "w-[560px]", lg: "w-[720px]" } as const;

export function Modal({ open, onOpenChange, size = "md", title, description, children, footer, closable = true, inline }: ModalProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId(), descId = React.useId();

  React.useEffect(() => {
    if (!open || inline) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () => [...(el?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [])].filter((x) => !x.hasAttribute("disabled"));
    (focusables()[0] ?? el)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && closable) onOpenChange(false);
      if (e.key === "Tab") {
        const f = focusables(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; prev?.focus(); };
  }, [open, inline, closable, onOpenChange]);

  if (!open) return null;

  const dialog = (
    <div ref={ref} role="dialog" aria-modal={!inline || undefined} aria-labelledby={titleId} aria-describedby={description ? descId : undefined} tabIndex={-1}
      className={cn("flex max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-xl border border-border-default bg-bg-surface shadow-floating outline-none", widths[size])}>
      <div className="flex items-center gap-3 border-b border-border-subtle py-[18px] pl-6 pr-5">
        <h2 id={titleId} className="flex-1 text-title-card text-text-primary">{title}</h2>
        {closable && (
          <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="inline-flex size-6 items-center justify-center rounded-sm text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary">
            <X size={16} aria-hidden />
          </button>
        )}
      </div>
      {(description || children) && (
        <div className="flex min-h-0 flex-col gap-[14px] overflow-y-auto px-6 py-5">
          {description && <p id={descId} className="text-body-small-regular text-text-secondary">{description}</p>}
          {children}
        </div>
      )}
      {footer && <div className="flex justify-end gap-[10px] border-t border-border-subtle px-6 py-4">{footer}</div>}
    </div>
  );

  if (inline) return dialog;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-page/50 p-4 backdrop-blur-[var(--blur-backdrop-blur)]"
      onMouseDown={(e) => e.target === e.currentTarget && closable && onOpenChange(false)}>
      {dialog}
    </div>
  );
}
