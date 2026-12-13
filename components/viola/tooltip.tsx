"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * tooltip — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): tooltip 153:760 (8 variants)
 *
 * Figma: 🧩 Tooltip › tooltip (position=top|bottom|left|right × type=dark|light)
 *   bubble 6/10 padding, r8, label/default, shadow/floating, 12 × 7 arrow
 *   dark:  text/primary fill, bg/surface text (flips in dark mode)
 *   light: bg/surface fill, 1 px border/default, text/primary text
 * A short phrase only — anything longer belongs in a popover. Shows on hover and keyboard focus.
 * Positioned on the page (fixed), so it's never clipped by a table or card; scrolling hides it.
 */

export type TooltipProps = {
  content: string;
  position?: "top" | "bottom" | "left" | "right";
  type?: "dark" | "light";
  children: React.ReactElement;
  /** Docs only: keep it open. */
  open?: boolean;
};

const place = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
} as const;
const arrow = {
  top: "left-1/2 top-full -translate-x-1/2 -translate-y-1/2",
  bottom: "left-1/2 bottom-full -translate-x-1/2 translate-y-1/2",
  left: "top-1/2 left-full -translate-y-1/2 -translate-x-1/2",
  right: "top-1/2 right-full -translate-y-1/2 translate-x-1/2",
} as const;

export function Tooltip({ content, position = "top", type = "dark", children, open: forced }: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const [rect, setRect] = React.useState<DOMRect | null>(null);
  const ref = React.useRef<HTMLSpanElement>(null);
  const id = React.useId();
  const show = forced ?? open;
  // In product UI the bubble is positioned on the page (fixed), so tables, cards and scroll areas never clip it.
  // `open` (docs) keeps it in place next to its trigger.
  const fixed = forced === undefined;
  const reveal = () => { setRect(ref.current?.getBoundingClientRect() ?? null); setOpen(true); };
  React.useEffect(() => {
    if (!open || !fixed) return;
    const hide = () => setOpen(false);
    window.addEventListener("scroll", hide, true);
    return () => window.removeEventListener("scroll", hide, true);
  }, [open, fixed]);
  const child = React.cloneElement(children as React.ReactElement<Record<string, unknown>>, { "aria-describedby": show ? id : undefined });
  const fixedStyle: React.CSSProperties | undefined = fixed && rect ? {
    top: { top: rect.top - 8, bottom: rect.bottom + 8, left: rect.top + rect.height / 2, right: rect.top + rect.height / 2 }[position],
    left: { top: rect.left + rect.width / 2, bottom: rect.left + rect.width / 2, left: rect.left - 8, right: rect.right + 8 }[position],
    transform: { top: "translate(-50%, -100%)", bottom: "translate(-50%, 0)", left: "translate(-100%, -50%)", right: "translate(0, -50%)" }[position],
  } : undefined;
  return (
    <span ref={ref} className="relative inline-flex" onMouseEnter={reveal} onMouseLeave={() => setOpen(false)} onFocus={reveal} onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {child}
      {show && (fixed ? rect : true) && (
        <span id={id} role="tooltip" style={fixedStyle} className={cn(
          "pointer-events-none z-50 whitespace-nowrap rounded-md px-[10px] py-[6px] text-label-default normal-case tracking-normal shadow-floating",
          type === "dark" ? "bg-text-primary text-bg-surface" : "border border-border-default bg-bg-surface text-text-primary",
          fixed ? "fixed" : cn("absolute", place[position]),
        )}>
          {content}
          <span aria-hidden className={cn("absolute size-[9px] rotate-45", type === "dark" ? "bg-text-primary" : "border-b border-r border-border-default bg-bg-surface",
            type === "light" && position === "bottom" && "rotate-[225deg]", type === "light" && position === "left" && "-rotate-45", type === "light" && position === "right" && "rotate-[135deg]",
            arrow[position])} />
        </span>
      )}
    </span>
  );
}
