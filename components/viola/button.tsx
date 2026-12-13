import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * button — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): button 64:29 (144 variants)
 *
 * Figma: 🧩 Button › button
 *   type=primary|secondary|ghost      → variant   (`type` is reserved by HTML <button>)
 *   size=md|sm|xs                     → size
 *   content=label                     → children
 *   content=icon-left / icon-right    → iconLeft / iconRight + children
 *   content=icon-only                 → icon + aria-label (no children)
 *   state=default|hover|active|disabled → real :hover / :active / disabled.
 *                                       `state` forces a look (docs, screenshots).
 */

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "sm" | "xs";
export type ButtonState = "default" | "hover" | "active" | "disabled";

type Common = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Force a Figma state for documentation. Leave unset in product UI. */
  state?: ButtonState;
  /** Destructive action (Cancel plan, Sell all, Cancel order, Close account): a primary button with the semantic/error fill.
   *  Never the P&L red (semantic/negative): that's only for money that moved. */
  destructive?: boolean;
};

type LabelProps = Common & {
  children: React.ReactNode;
  iconLeft?: LucideIcon;
  iconRight?: LucideIcon;
  icon?: never;
};

type IconOnlyProps = Common & {
  icon: LucideIcon;
  "aria-label": string;
  children?: never;
  iconLeft?: never;
  iconRight?: never;
};

export type ButtonProps = LabelProps | IconOnlyProps;

/* Sizes, from the Figma variants */
const box = {
  label: {
    md: "h-control gap-2 rounded-lg",          // 36 · gap 8 · r10
    sm: "h-[28px] gap-2 rounded-md",            // 28 · gap 8 · r8
    xs: "h-[22px] gap-2 rounded-sm",            // 22 · gap 8 · r6
  },
  padX: {
    md: "px-4",                                 // 16
    sm: "px-[14px]",
    xs: "px-[10px]",
  },
  iconOnly: {
    md: "size-control rounded-lg",              // 36 × 36
    sm: "size-[28px] rounded-md",               // 28 × 28, same height as sm label buttons and sm fields
    xs: "size-[22px] rounded-sm",               // 22 × 22, same height as xs label buttons
  },
} as const;

const iconPx = {
  label: { md: 16, sm: 14, xs: 12 },
  iconOnly: { md: 18, sm: 16, xs: 14 },
} as const;

/* Text styles, from the Figma variants */
const textStyle = (size: ButtonSize) => (size === "md" ? "text-body-emphasis" : "text-label-strong");

/* Colours. Each state is written twice: the real pseudo-class, and data-state for forced docs states. */
const colour = {
  primary: cn(
    "bg-accent-primary text-text-on-accent",
    "hover:bg-accent-primary-hover data-[state=hover]:bg-accent-primary-hover",
    "active:bg-accent-primary-active data-[state=active]:bg-accent-primary-active",
  ),
  secondary: cn(
    "bg-button-secondary-bg text-text-primary border border-border-default",
    "hover:bg-bg-hover data-[state=hover]:bg-bg-hover",
    "active:bg-bg-hover active:border-accent-primary data-[state=active]:bg-bg-hover data-[state=active]:border-accent-primary",
  ),
  ghost: cn(
    "text-accent-primary",
    "hover:text-accent-primary-hover data-[state=hover]:text-accent-primary-hover",
    "active:text-accent-primary-active data-[state=active]:text-accent-primary-active",
  ),
  /* Ghost icon-only is the toolbar button: muted icon, grey hover fill */
  ghostIcon: cn(
    "text-icon-muted",
    "hover:bg-bg-hover hover:text-text-secondary data-[state=hover]:bg-bg-hover data-[state=hover]:text-text-secondary",
    "active:bg-bg-hover active:text-text-primary data-[state=active]:bg-bg-hover data-[state=active]:text-text-primary",
  ),
} as const;

const disabledColour = {
  filled: "bg-bg-surface-subtle text-text-muted border border-border-default",
  ghost: "bg-transparent text-text-muted",
  ghostIcon: "bg-transparent text-icon-muted opacity-50",
} as const;

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = "primary",
    size = "md",
    state,
    className,
    disabled,
    type = "button",
    icon: Icon,
    iconLeft: IconLeft,
    iconRight: IconRight,
    children,
    destructive,
    ...rest
  } = props as Common & {
    icon?: LucideIcon;
    iconLeft?: LucideIcon;
    iconRight?: LucideIcon;
    children?: React.ReactNode;
  };

  const iconOnly = !!Icon;
  const isDisabled = disabled || state === "disabled";

  const colourKey = variant === "ghost" && iconOnly ? "ghostIcon" : variant;
  const disabledKey = variant === "ghost" ? (iconOnly ? "ghostIcon" : "ghost") : "filled";

  const iconSize = iconOnly ? iconPx.iconOnly[size] : iconPx.label[size];

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      data-state={state && state !== "default" ? state : undefined}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap transition-colors",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary",
        "disabled:pointer-events-none",
        iconOnly ? box.iconOnly[size] : [box.label[size], variant !== "ghost" && box.padX[size]],
        !iconOnly && textStyle(size),
        isDisabled
          ? disabledColour[disabledKey]
          : destructive && variant === "primary"
            ? "bg-semantic-error text-text-on-accent hover:brightness-95 active:brightness-90 data-[state=hover]:brightness-95 data-[state=active]:brightness-90"
            : colour[colourKey],
        className,
      )}
      {...rest}
    >
      {iconOnly && Icon ? (
        <Icon size={iconSize} aria-hidden />
      ) : (
        <>
          {IconLeft && <IconLeft size={iconSize} aria-hidden />}
          {children}
          {IconRight && <IconRight size={iconSize} aria-hidden />}
        </>
      )}
    </button>
  );
});
