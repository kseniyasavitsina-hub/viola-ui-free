import * as React from "react";
import { X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * tag — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): tag 150:772 (7 variants)
 *
 * Figma: 🧩 Tag › tag
 *   state=default|hover|error|disabled|positive|warning|accent → tone + disabled (hover comes from CSS)
 *   X-close (boolean) → onRemove   · icon (boolean) → icon   · flag (boolean) → flag (a 14 px node, e.g. <Flag />)
 *
 *   22 px high, 8 px left / 6 px right padding, 5 px gap, r6, label/default, 1 px border
 *   icon 12 px, close X 10 px in the tone colour (icon/muted on neutral); disabled = border/subtle at 60% opacity
 *
 * Tone is cosmetic. Green and red are for money that moved — a positive or error tag must not imply a gain or loss.
 */

export type TagProps = {
  tone?: "default" | "accent" | "warning" | "positive" | "error";
  disabled?: boolean;
  icon?: LucideIcon;
  flag?: React.ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
  children: React.ReactNode;
  className?: string;
};

const tones = {
  default: ["border-border-default bg-bg-surface-subtle text-text-primary", "text-icon-muted"],
  accent: ["border-accent-primary-border bg-accent-primary-subtle text-accent-primary", "text-accent-primary"],
  warning: ["border-semantic-warning-border bg-semantic-warning-subtle text-semantic-warning", "text-semantic-warning"],
  positive: ["border-semantic-positive-border bg-semantic-positive-subtle text-semantic-positive", "text-semantic-positive"],
  error: ["border-semantic-error-border bg-semantic-error-subtle text-semantic-error", "text-semantic-error"],
} as const;

export function Tag({ tone = "default", disabled, icon: Icon, flag, onRemove, removeLabel, children, className }: TagProps) {
  const [box, x] = tones[tone];
  return (
    <span
      aria-disabled={disabled || undefined}
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-[5px] whitespace-nowrap rounded-sm border pl-2 text-label-default transition-colors",
        onRemove ? "pr-[6px]" : "pr-2",
        disabled ? "border-border-subtle bg-bg-surface-subtle text-text-primary opacity-60" : box,
        !disabled && tone === "default" && onRemove && "hover:bg-bg-hover",
        className,
      )}
    >
      {flag && <span className="inline-flex size-[14px] shrink-0 items-center justify-center overflow-hidden rounded-full">{flag}</span>}
      {Icon && <Icon size={12} className={cn("shrink-0", tone === "default" ? "text-icon-muted" : x)} aria-hidden />}
      {children}
      {onRemove && (
        <button
          type="button"
          disabled={disabled}
          onClick={onRemove}
          aria-label={removeLabel ?? `Remove ${typeof children === "string" ? children : "tag"}`}
          className={cn("-m-[3px] inline-flex size-4 items-center justify-center rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-accent-primary", disabled ? "text-icon-muted" : x)}
        >
          <X size={10} strokeWidth={2} aria-hidden />
        </button>
      )}
    </span>
  );
}
