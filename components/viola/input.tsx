"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { FieldCaption, FieldLabel, fieldBox, useFieldIds, type FieldSize } from "./field";

/**
 * input — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): input 156:874 (12 variants)
 *
 * Figma: 🧩 Input › input
 *   size=md|sm                         → size (field 36 / 28 high)
 *   state=default|hover|pressed|filled → real :hover, :focus and value
 *   state=disabled                     → disabled
 *   state=error                        → error (true, or a message shown as the caption)
 *   label · caption · icon-left · icon-right · text-right → label, caption, iconLeft, iconRight, suffix
 *
 * Amounts: pass numeric for tabular figures, and suffix="EUR" for the currency.
 */

export type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> & {
  size?: FieldSize;
  label?: React.ReactNode;
  caption?: React.ReactNode;
  /** true for the error look; a string is also shown as the caption, in the error colour. */
  error?: boolean | string;
  iconLeft?: LucideIcon;
  iconRight?: LucideIcon;
  /** Right-aligned text inside the field, e.g. a currency code. */
  suffix?: React.ReactNode;
  /** Tabular figures, for amounts and quantities. */
  numeric?: boolean;
  /** Docs only: force the hover or pressed look. */
  forceState?: "hover" | "pressed";
  className?: string;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = "md", label, caption, error, iconLeft: IconLeft, iconRight: IconRight, suffix, numeric, forceState, disabled, id, className, ...rest },
  ref,
) {
  const { inputId, captionId } = useFieldIds(id);
  const hasError = !!error;
  const captionText = typeof error === "string" ? error : caption;
  const icon = size === "md" ? { left: 16, right: 14 } : { left: 12, right: 12 };

  return (
    <div className={cn("flex w-full flex-col gap-[6px]", disabled && "opacity-60", className)}>
      {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
      <div data-state={forceState} className={fieldBox(size, { error: hasError, disabled })}>
        {IconLeft && <IconLeft size={icon.left} className="shrink-0 text-icon-muted" aria-hidden />}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={captionText ? captionId : undefined}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-body-small-regular text-text-primary outline-none",
            "placeholder:text-text-muted disabled:text-text-muted disabled:cursor-not-allowed",
            numeric && "tnum",
          )}
          {...rest}
        />
        {suffix && <span className="shrink-0 text-body-small-regular text-text-muted">{suffix}</span>}
        {IconRight && <IconRight size={icon.right} className="shrink-0 text-icon-muted" aria-hidden />}
      </div>
      {captionText && <FieldCaption id={captionId} error={hasError}>{captionText}</FieldCaption>}
    </div>
  );
});
