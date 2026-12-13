"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * button-group — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): button-group 125:10 (8 segment variants) · bar 125:11
 *
 * Figma: 🧩 Button Group › button-group (segment set)
 *   size=sm|md                         → size      (group 32 / 36 high, segments 26 / 30)
 *   state=active                       → the segment whose value === value
 *   state=hover                        → real :hover (or `forceHover` for docs)
 *   state=disabled                     → option.disabled
 *   state=default                      → everything else
 *
 * Exactly one segment is active. Behaves as a radio group:
 * arrow keys move and select, Home/End jump to the ends.
 */

export type ButtonGroupSize = "sm" | "md";

export type ButtonGroupOption<V extends string = string> = {
  value: V;
  label: React.ReactNode;
  disabled?: boolean;
};

export type ButtonGroupProps<V extends string = string> = {
  options: ButtonGroupOption<V>[];
  value: V;
  onValueChange: (value: V) => void;
  size?: ButtonGroupSize;
  "aria-label": string;
  className?: string;
  /** Docs only: show this segment in its hover look. */
  forceHover?: V;
};

const segmentHeight = { sm: "h-[26px]", md: "h-[30px]" } as const;

export function ButtonGroup<V extends string = string>({
  options,
  value,
  onValueChange,
  size = "sm",
  className,
  forceHover,
  ...aria
}: ButtonGroupProps<V>) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);

  function move(from: number, step: 1 | -1 | "first" | "last") {
    if (!enabled.length) return;
    let next: number;
    if (step === "first") next = enabled[0];
    else if (step === "last") next = enabled[enabled.length - 1];
    else {
      const pos = enabled.indexOf(from);
      next = enabled[(pos + step + enabled.length) % enabled.length];
    }
    onValueChange(options[next].value);
    refs.current[next]?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const map: Record<string, 1 | -1 | "first" | "last"> = {
      ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: "first", End: "last",
    };
    const step = map[e.key];
    if (step === undefined) return;
    e.preventDefault();
    move(i, step);
  }

  return (
    <div
      role="radiogroup"
      aria-label={aria["aria-label"]}
      className={cn(
        "inline-flex items-center gap-[3px] rounded-md bg-bg-surface-subtle p-[3px]", // r8 · pad 3 · gap 3
        className,
      )}
    >
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={o.disabled}
            tabIndex={active ? 0 : -1}
            data-state={active ? "active" : forceHover === o.value ? "hover" : undefined}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex select-none items-center justify-center whitespace-nowrap rounded-sm border px-3 transition-colors", // r6 · 12
              "text-label-default",
              "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-primary",
              segmentHeight[size],
              active
                ? "border-border-default bg-bg-surface text-accent-primary"
                : cn(
                    "border-transparent text-text-muted",
                    "hover:bg-bg-hover hover:text-text-secondary data-[state=hover]:bg-bg-hover data-[state=hover]:text-text-secondary",
                  ),
              "disabled:pointer-events-none disabled:opacity-60",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
