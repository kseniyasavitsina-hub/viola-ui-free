import * as React from "react";

/**
 * logo/mark — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): logo/mark 2840:170
 *
 * Figma: 📊 Sidebar › logo/mark. A dot and a slanted bar on a 14 × 14 grid.
 * Paints with currentColor: accent/primary by default, text/on-accent on an accent fill.
 * Scale with `size` (16 in 44 px tiles, 14 on 28 px tiles).
 */
export function LogoMark({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden className={className}>
      <circle cx="2.45" cy="3.15" r="2.45" fill="currentColor" />
      <rect
        width="3.54648"
        height="13.9161"
        rx="1.77324"
        transform="matrix(0.831233 0.555924 -0.544614 0.838687 11.0345 0.357452)"
        fill="currentColor"
      />
    </svg>
  );
}
