"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * range-tabs + range-pill — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): range-tabs 119:504 · range-pill 119:503 (4)
 *
 * Figma: 🧩 Tabs › range-tabs, range-pill
 *   range-pill state=default|hover|active|disabled — 26 px, 12 px side padding, r6, label/default
 *   default text/muted · hover bg/hover + text/secondary · active accent/primary-subtle + accent/primary · disabled 50%
 *   range-tabs: pills in a row, 4 px apart. Exactly one is active.
 *
 * Time ranges on charts (7D, 1M, YTD, 1Y, All). For other choices use ButtonGroup.
 * Keyboard: radio group — arrow keys move and select.
 */

export type RangeOption<V extends string = string> = { value: V; label: React.ReactNode; disabled?: boolean };

export type RangeTabsProps<V extends string = string> = {
  options: RangeOption<V>[];
  value: V;
  onValueChange: (value: V) => void;
  "aria-label": string;
  className?: string;
  forceHover?: V;
};

export function RangeTabs<V extends string = string>({ options, value, onValueChange, className, forceHover, ...aria }: RangeTabsProps<V>) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const pos = enabled.indexOf(i);
    const map: Record<string, number | undefined> = {
      ArrowRight: enabled[(pos + 1) % enabled.length], ArrowDown: enabled[(pos + 1) % enabled.length],
      ArrowLeft: enabled[(pos - 1 + enabled.length) % enabled.length], ArrowUp: enabled[(pos - 1 + enabled.length) % enabled.length],
      Home: enabled[0], End: enabled[enabled.length - 1],
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onValueChange(options[next].value);
    refs.current[next]?.focus();
  }
  return (
    <div role="radiogroup" aria-label={aria["aria-label"]} className={cn("inline-flex items-center gap-1", className)}>
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            disabled={o.disabled}
            data-state={active ? "active" : forceHover === o.value ? "hover" : undefined}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex h-[26px] items-center justify-center rounded-sm px-3 text-label-default tnum outline-none transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-primary",
              active
                ? "bg-accent-primary-subtle text-accent-primary"
                : "text-text-muted hover:bg-bg-hover hover:text-text-secondary data-[state=hover]:bg-bg-hover data-[state=hover]:text-text-secondary",
              "disabled:pointer-events-none disabled:opacity-50",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
