import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * skeleton — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): skeleton 2543:169 (5 variants)
 *
 * Figma: 🧩 Skeleton › skeleton (type=kpi-card|chart-card|table-row|list-item|text-block)
 *   Bones are bg/hover, fully rounded at their height (10 px → r5, 12 → r6, 24 → r6, chart r8).
 *   Cards keep the real card: bg/surface, 1 px border/default, r12, 20 px padding.
 *   Use <Bone> to build any loading layout; the presets match the Figma types.
 */

export function Bone({ w, h = 10, r, className }: { w?: number | string; h?: number; r?: number; className?: string }) {
  return <span aria-hidden className={cn("block animate-pulse bg-bg-hover", className)} style={{ width: w, height: h, borderRadius: r ?? Math.min(h / 2, 6) }} />;
}

export function Skeleton({ type, className }: { type: "kpi-card" | "chart-card" | "table-row" | "list-item" | "text-block"; className?: string }) {
  const card = "flex flex-col rounded-xl border border-border-default bg-bg-surface p-5";
  const body = {
    "kpi-card": (
      <div className={cn(card, "w-[280px] gap-[10px]")}><Bone w={90} /><Bone w={150} h={24} /><Bone w={120} /></div>
    ),
    "chart-card": (
      <div className={cn(card, "w-[520px] gap-3")}>
        <Bone w={120} h={12} /><Bone w={200} /><Bone w="100%" h={200} r={8} />
        <div className="flex gap-2">{[0, 1, 2, 3, 4].map((i) => <Bone key={i} w={36} h={20} r={6} />)}</div>
      </div>
    ),
    "table-row": (
      <div className="flex h-[56px] w-[720px] items-center gap-6 border-b border-border-subtle px-4">
        <div className="flex w-[320px] flex-col gap-[6px]"><Bone w={110} h={12} /><Bone w={160} /></div>
        <Bone w={56} h={12} /><Bone w={64} h={12} /><Bone w={72} h={12} /><Bone w={80} h={12} />
      </div>
    ),
    "list-item": (
      <div className="flex h-[56px] w-[340px] items-center gap-3">
        <Bone w={36} h={36} r={18} />
        <div className="flex flex-1 flex-col gap-[6px]"><Bone w={120} h={12} /><Bone w={180} /></div>
        <Bone w={56} h={12} />
      </div>
    ),
    "text-block": (
      <div className="flex w-[360px] flex-col gap-2"><Bone w="100%" /><Bone w="86%" /><Bone w="60%" /></div>
    ),
  }[type];
  return <div role="status" aria-label="Loading" className={className}>{body}</div>;
}
