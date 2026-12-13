"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * ScrollArea — Viola UI (code only; Figma shows scrolling regions as clipped frames)
 *
 * A vertical scroll region with an overlay scrollbar: the native bar is hidden and a 6 px thumb in border/default
 * (border/control while hovered or dragged) fades in while the area scrolls and fades out 900 ms after it stops.
 * Behaves the same in every browser and OS, and takes no layout width.
 * Drag the thumb to scroll. When the content fits, there is no thumb and nothing scrolls.
 *
 *   <ScrollArea as="aside" aria-label="Watchlist" className="w-[350px]" viewportClassName="flex flex-col gap-6 p-6">…</ScrollArea>
 *
 * The outer element needs a height (from a flex parent or a class) for the area to scroll.
 */

type ScrollAreaProps = {
  as?: "div" | "aside" | "section" | "nav";
  className?: string;
  /** Classes for the scrolling element (padding, gap, flex). */
  viewportClassName?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">;

export function ScrollArea({ as: Tag = "div", className, viewportClassName, children, ...rest }: ScrollAreaProps) {
  const vp = React.useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = React.useState({ h: 0, top: 0 });
  const [visible, setVisible] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);

  const measure = React.useCallback(() => {
    const el = vp.current;
    if (!el) return;
    const { scrollHeight: sh, clientHeight: ch, scrollTop: st } = el;
    if (sh <= ch + 1) return setThumb({ h: 0, top: 0 });
    const h = Math.max(32, (ch / sh) * ch);
    setThumb({ h, top: (st / (sh - ch)) * (ch - h) });
  }, []);

  const flash = React.useCallback(() => {
    setVisible(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setVisible(false), 900);
  }, []);

  React.useEffect(() => {
    const el = vp.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const mo = new MutationObserver(measure);
    mo.observe(el, { childList: true, subtree: true });
    return () => { ro.disconnect(); mo.disconnect(); window.clearTimeout(timer.current); };
  }, [measure]);

  function onThumbDown(e: React.PointerEvent<HTMLDivElement>) {
    const el = vp.current;
    if (!el) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setHeld(true);
    const startY = e.clientY, startTop = el.scrollTop;
    const k = (el.scrollHeight - el.clientHeight) / Math.max(1, el.clientHeight - thumb.h);
    const move = (ev: PointerEvent) => { el.scrollTop = startTop + (ev.clientY - startY) * k; };
    const up = () => { setHeld(false); flash(); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <Tag className={cn("relative flex min-h-0 flex-col", className)} {...rest}>
      <div
        ref={vp}
        onScroll={() => { measure(); flash(); }}
        className={cn("relative min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", viewportClassName)}
      >
        {children}
      </div>
      {thumb.h > 0 && (
        <div
          aria-hidden
          onPointerDown={onThumbDown}
          onPointerEnter={() => setVisible(true)}
          onPointerLeave={() => !held && flash()}
          className={cn(
            "group absolute right-0 top-0 z-20 w-[10px] cursor-default px-[2px] transition-opacity duration-200",
            visible || held ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          style={{ height: thumb.h, transform: `translateY(${thumb.top}px)` }}
        >
          <div className={cn("h-full w-[6px] rounded-full transition-colors", held ? "bg-border-control" : "bg-border-default group-hover:bg-border-control")} />
        </div>
      )}
    </Tag>
  );
}
