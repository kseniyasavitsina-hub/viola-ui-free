"use client";

import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * toast — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): toast 2320:98 (8 variants)
 *
 * Figma: 🧩 Toast › toast (tone=info|success|warning|error × type=default|action; description, close)
 *   380 px, bg/surface, 1 px border/default, r10, shadow/floating, 14/14/14/16 padding, 12 px gap
 *   icon 16 in the tone colour · title body/strong · description body/small-regular text/secondary (2 px gap)
 *   action label/default accent/primary (6 px above) · close 16 px icon/muted
 *
 * <Toaster /> once near the root; call toast({...}) anywhere. Toasts stack top-right, newest on top, and leave after 5 s
 * (errors stay until closed). They never carry the only copy of important information.
 */

export type ToastTone = "info" | "success" | "warning" | "error";
export type ToastData = { id?: string; tone?: ToastTone; title: string; description?: string; action?: { label: string; onClick: () => void }; duration?: number };

const icons = { info: [Info, "text-accent-primary"], success: [CheckCircle2, "text-semantic-positive"], warning: [AlertTriangle, "text-semantic-warning"], error: [AlertCircle, "text-semantic-error"] } as const;

export function Toast({ tone = "info", title, description, action, onClose, className }: ToastData & { onClose?: () => void; className?: string }) {
  const [Icon, ink] = icons[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("pointer-events-auto flex w-[380px] max-w-full gap-3 rounded-lg border border-border-default bg-bg-surface py-[14px] pl-4 pr-[14px] shadow-floating", className)}>
      <Icon size={16} className={cn("mt-[2px] shrink-0", ink)} aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <div className="text-body-strong text-text-primary">{title}</div>
        {description && <div className="text-body-small-regular text-text-secondary">{description}</div>}
        {action && (
          <button type="button" onClick={action.onClick} className="mt-[6px] self-start rounded-xs text-label-default text-accent-primary outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">
            {action.label}
          </button>
        )}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Close" className="mt-[2px] inline-flex size-4 shrink-0 items-center justify-center text-icon-muted outline-none hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary">
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}

type Listener = (t: Required<Pick<ToastData, "id">> & ToastData) => void;
const listeners = new Set<Listener>();
let n = 0;
export function toast(t: ToastData) {
  const id = t.id ?? `t${++n}`;
  listeners.forEach((l) => l({ ...t, id }));
  return id;
}

export function Toaster() {
  const [items, setItems] = React.useState<(ToastData & { id: string })[]>([]);
  React.useEffect(() => {
    const l: Listener = (t) => {
      setItems((s) => [...s.filter((x) => x.id !== t.id), t].slice(-3));
      const d = t.duration ?? (t.tone === "error" ? 0 : 5000);
      if (d) setTimeout(() => setItems((s) => s.filter((x) => x.id !== t.id)), d);
    };
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-3 md:inset-x-auto md:right-6 md:top-6 md:items-end">
      {[...items].reverse().map((t) => <Toast key={t.id} {...t} onClose={() => setItems((s) => s.filter((x) => x.id !== t.id))} />)}
    </div>
  );
}
