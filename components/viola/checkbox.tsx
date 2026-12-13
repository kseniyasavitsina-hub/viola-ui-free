"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * checkbox — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): checkbox 132:698 (12 variants)
 *
 * Figma: 🧩 Checkbox › checkbox
 *   type=default|checked|intermediate  → checked={false|true|"intermediate"}
 *   state=default|hover|disabled|error → real :hover, disabled, error
 *   label (body/small-regular, text/secondary) → children
 *
 * A native <input type="checkbox">, so it works in forms and with screen readers.
 */

export type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "checked" | "onChange"> & {
  checked: boolean | "intermediate";
  onCheckedChange?: (checked: boolean) => void;
  error?: boolean;
  /** Docs only: force the hover look. */
  forceState?: "hover";
  children?: React.ReactNode;
};

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { checked, onCheckedChange, error, disabled, forceState, children, className, ...rest },
  ref,
) {
  const inner = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => inner.current as HTMLInputElement);
  const on = checked === true || checked === "intermediate";
  React.useEffect(() => {
    if (inner.current) inner.current.indeterminate = checked === "intermediate";
  }, [checked]);

  return (
    <label className={cn("group inline-flex select-none items-center gap-2", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer", className)}>
      <span className="relative inline-flex size-4 shrink-0">
        <input
          ref={inner}
          type="checkbox"
          checked={checked === true}
          aria-checked={checked === "intermediate" ? "mixed" : checked}
          aria-invalid={error || undefined}
          disabled={disabled}
          data-state={forceState}
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          className={cn(
            "peer size-4 appearance-none rounded-xs border outline-none transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary",
            disabled
              ? on ? "border-accent-primary bg-accent-primary" : "border-border-default bg-bg-surface-subtle"
              : error
                ? on
                  ? "border-semantic-error bg-semantic-error"
                  : "border-semantic-error bg-bg-surface shadow-[inset_0_0_0_0.5px_var(--semantic-error)]"
                : on
                  ? "border-accent-primary bg-accent-primary group-hover:border-accent-primary-hover group-hover:bg-accent-primary-hover data-[state=hover]:border-accent-primary-hover data-[state=hover]:bg-accent-primary-hover"
                  : "border-border-control bg-bg-surface group-hover:border-accent-primary group-hover:shadow-[inset_0_0_0_0.5px_var(--accent-primary)] data-[state=hover]:border-accent-primary data-[state=hover]:shadow-[inset_0_0_0_0.5px_var(--accent-primary)]",
          )}
          {...rest}
        />
        {on && (
          <svg viewBox="0 0 16 16" className="pointer-events-none absolute inset-0 size-4 text-text-on-accent" aria-hidden>
            {checked === "intermediate" ? (
              <path d="M4.5 8h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            ) : (
              <path d="M4 8.2l2.6 2.6L12 5.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            )}
          </svg>
        )}
      </span>
      {children && <span className={cn("text-body-small-regular", disabled ? "text-text-muted" : "text-text-secondary")}>{children}</span>}
    </label>
  );
});
