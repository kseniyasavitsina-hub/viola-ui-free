import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * alert — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): alert 135:1070 (16 variants)
 *
 * Figma: 🧩 Alert › alert (tone=info|success|warning|error × type=default|closable|action|closable-action)
 *   In the layout flow (not floating). 11/12/11/14 padding, 10 px gap, r10, 1 px tone border.
 *   info    accent/primary-subtle + accent/primary-border, icon accent/primary
 *   success semantic/positive-subtle + -border, icon semantic/positive
 *   warning semantic/warning-subtle + -border, icon semantic/warning
 *   error   semantic/error-subtle + -border, icon semantic/error (errors are never the loss red)
 *   message body/small text/primary · action label/default in the tone colour · close 16 px icon/muted
 */

export type AlertProps = {
  tone?: "info" | "success" | "warning" | "error";
  children: React.ReactNode;
  action?: { label: string; onClick?: () => void; href?: string };
  onClose?: () => void;
  className?: string;
};

const T = {
  info: { box: "border-accent-primary-border bg-accent-primary-subtle", ink: "text-accent-primary", Icon: Info },
  success: { box: "border-semantic-positive-border bg-semantic-positive-subtle", ink: "text-semantic-positive", Icon: CheckCircle2 },
  warning: { box: "border-semantic-warning-border bg-semantic-warning-subtle", ink: "text-semantic-warning", Icon: AlertTriangle },
  error: { box: "border-semantic-error-border bg-semantic-error-subtle", ink: "text-semantic-error", Icon: AlertCircle },
} as const;

export function Alert({ tone = "info", children, action, onClose, className }: AlertProps) {
  const t = T[tone];
  const actionCls = cn("shrink-0 rounded-xs text-label-default outline-none hover:opacity-80 focus-visible:outline-2 focus-visible:outline-accent-primary", t.ink);
  return (
    <div role={tone === "error" || tone === "warning" ? "alert" : "status"} className={cn("flex min-h-[40px] items-center gap-[10px] rounded-lg border py-[10px] pl-[14px] pr-3", t.box, className)}>
      <t.Icon size={16} className={cn("shrink-0", t.ink)} aria-hidden />
      <div className="min-w-0 flex-1 text-body-small text-text-primary">{children}</div>
      {action && (action.href ? <a href={action.href} className={actionCls}>{action.label}</a> : <button type="button" onClick={action.onClick} className={actionCls}>{action.label}</button>)}
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="inline-flex size-4 shrink-0 items-center justify-center rounded-xs text-icon-muted outline-none hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary">
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}
