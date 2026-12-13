import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * Shared field parts for input, select and date-picker.
 * Figma: label (label/default, uppercase, text/muted) · 6 px gap · field · 6 px gap · caption (caption/default).
 */

export type FieldSize = "md" | "sm";
export type FieldState = "default" | "hover" | "pressed" | "filled" | "disabled" | "error";

export function FieldLabel({ htmlFor, id, children }: { htmlFor?: string; id?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} id={id} className="text-label-default uppercase text-text-muted">
      {children}
    </label>
  );
}

export function FieldCaption({ id, error, children }: { id?: string; error?: boolean; children: React.ReactNode }) {
  return (
    <p id={id} className={cn("text-caption-default", error ? "text-semantic-error" : "text-text-muted")}>
      {children}
    </p>
  );
}

/** The box around the value: 36 / 28 high, r10 / r8, 1 px border; 1.5 px accent or error border when focused or invalid. */
export function fieldBox(size: FieldSize, opts: { error?: boolean; disabled?: boolean; open?: boolean }) {
  const { error, disabled, open } = opts;
  return cn(
    "flex w-full items-center gap-2 border transition-colors",
    size === "md" ? "h-control rounded-lg px-3" : "h-[28px] rounded-md px-[10px]",
    disabled
      ? "border-border-subtle bg-bg-surface-subtle"
      : error
        ? "border-semantic-error bg-bg-surface shadow-[inset_0_0_0_0.5px_var(--semantic-error)]"
        : open
          ? "border-accent-primary bg-bg-surface shadow-[inset_0_0_0_0.5px_var(--accent-primary)]"
          : cn(
              "border-border-default bg-bg-surface",
              "hover:bg-bg-hover data-[state=hover]:bg-bg-hover",
              "focus-within:border-accent-primary focus-within:bg-bg-surface focus-within:shadow-[inset_0_0_0_0.5px_var(--accent-primary)]",
              "data-[state=pressed]:border-accent-primary data-[state=pressed]:bg-bg-surface data-[state=pressed]:shadow-[inset_0_0_0_0.5px_var(--accent-primary)]",
            ),
  );
}

export function useFieldIds(id?: string) {
  const auto = React.useId();
  const base = id ?? auto;
  return { inputId: base, labelId: `${base}-label`, captionId: `${base}-caption` };
}
