"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * toggle — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): toggle 152:776 (12 variants)
 *
 * Figma: 🧩 Toggle › toggle
 *   type=checked|unchecked        → checked
 *   state=default|hover|disabled  → real :hover, disabled
 *   size=md|sm                    → size (track 36 × 20 / 28 × 16, knob 16 / 12)
 *   label (body/small-regular, text/secondary) → children
 *
 * Unchecked: toggle/track-off with a toggle/track-off-border outline. Knob: white with shadow/control, in both states.
 *
 * For settings that take effect at once. If the choice needs confirming, use a checkbox or button-group.
 */

export type ToggleProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> & {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: "md" | "sm";
  /** Docs only: force the hover look. */
  forceState?: "hover";
  children?: React.ReactNode;
};

const dims = {
  md: { track: "h-5 w-[36px]", knob: "size-4", on: "translate-x-4" },        // 36 × 20, knob 16, travel 16
  sm: { track: "h-4 w-[28px]", knob: "size-3", on: "translate-x-3" },        // 28 × 16, knob 12, travel 12
} as const;

export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { checked, onCheckedChange, size = "md", disabled, forceState, children, className, id, ...rest },
  ref,
) {
  const auto = React.useId();
  const toggleId = id ?? auto;
  const d = dims[size];
  return (
    <span className={cn("group inline-flex select-none items-center gap-2", disabled ? "opacity-60" : "", className)}>
      <button
        ref={ref}
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        data-state={forceState}
        onClick={() => onCheckedChange?.(!checked)}
        className={cn(
          "relative inline-flex shrink-0 items-center rounded-full border p-px outline-none transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary",
          "disabled:cursor-not-allowed",
          d.track,
          checked
            ? cn("border-accent-primary bg-accent-primary", !disabled && "hover:border-accent-primary-hover hover:bg-accent-primary-hover data-[state=hover]:border-accent-primary-hover data-[state=hover]:bg-accent-primary-hover")
            : cn("border-toggle-track-off-border bg-toggle-track-off", !disabled && "hover:border-accent-primary data-[state=hover]:border-accent-primary"),
        )}
      >
        <span
          aria-hidden
          className={cn(
            "rounded-full bg-text-on-accent shadow-control transition-transform", // white in both modes, shadow/control
            d.knob,
            checked && d.on,
          )}
        />
      </button>
      {children && (
        <label htmlFor={toggleId} className={cn("text-body-small-regular", disabled ? "text-text-muted" : "cursor-pointer text-text-secondary")}>
          {children}
        </label>
      )}
    </span>
  );
});
