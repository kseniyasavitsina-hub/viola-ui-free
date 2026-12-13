import * as React from "react";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * avatar — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): avatar 2318:34 (8 variants)
 *
 * Figma: 🧩 Avatar › avatar
 *   type=initials|icon   → initials / icon
 *   size=sm|md|lg|xl     → size (24 / 32 / 40 / 56)
 *   status (boolean)     → status (accent dot with a bg/surface ring)
 *
 *   initials: accent/primary on accent/primary-subtle; caption/medium (sm, md), label/default (lg), title/card (xl)
 *   icon: text/secondary on bg/surface-subtle with a border/default outline; icon 12 / 16 / 18 / 24
 */

export type AvatarProps = {
  size?: "sm" | "md" | "lg" | "xl";
  initials?: string;
  icon?: LucideIcon;
  status?: boolean;
  /** Accessible name, e.g. the person's name. Leave out when the name is shown next to it. */
  label?: string;
  className?: string;
};

const box = { sm: "size-6", md: "size-8", lg: "size-[40px]", xl: "size-[56px]" } as const;
const text = { sm: "text-caption-medium", md: "text-caption-medium", lg: "text-label-default", xl: "text-title-card" } as const;
const iconSize = { sm: 12, md: 16, lg: 18, xl: 24 } as const;
const dot = { sm: "size-[6px] ring-[1.5px]", md: "size-2 ring-[1.5px]", lg: "size-[10px] ring-2", xl: "size-3 ring-2" } as const;

export function Avatar({ size = "md", initials, icon: Icon, status, label, className }: AvatarProps) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full",
        box[size],
        Icon ? "border border-border-default bg-bg-surface-subtle text-text-secondary" : cn("bg-accent-primary-subtle text-accent-primary", text[size]),
        className,
      )}
    >
      {Icon ? <Icon size={iconSize[size]} aria-hidden /> : initials}
      {status && <span className={cn("absolute bottom-0 right-0 rounded-full bg-accent-primary ring-bg-surface", dot[size])} />}
    </span>
  );
}
