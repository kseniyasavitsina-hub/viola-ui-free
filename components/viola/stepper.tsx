import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * stepper/bar + stepper/step — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): stepper/bar 321:7026 · stepper/step 321:22 (4)
 *
 * Figma: 🧩 Stepper › stepper/bar, stepper/step (state=complete|current|upcoming|error)
 *   step: 28 px round marker · 10 px gap · "STEP n" (caption/medium) over the title (body/small)
 *     complete: accent/primary marker with a white check; label accent
 *     current:  accent/primary marker with its number in text/on-accent; label accent
 *     upcoming: bg/surface-subtle marker with a border/default outline, number and texts in text/muted
 *     error:    semantic/error-subtle marker, semantic/error-border outline, x icon; label semantic/error
 *   bar: bg/surface card, 1 px border/default, r12, 18/24 padding, 16 px gap;
 *        connectors 2 px, accent/primary after a finished step, border/default otherwise
 *
 * For multi-step forms (onboarding, order flow). For checklists and timelines use ChecklistMarker.
 */

export type StepState = "complete" | "current" | "upcoming" | "error";

export type StepperProps = {
  steps: { title: string }[];
  /** 0-based index of the current step. Earlier steps are complete, later ones upcoming. */
  current: number;
  /** 0-based index of a step that failed (shown in the error state instead). */
  errorStep?: number;
  className?: string;
};

export function Stepper({ steps, current, errorStep, className }: StepperProps) {
  const stateOf = (i: number): StepState => (i === errorStep ? "error" : i < current ? "complete" : i === current ? "current" : "upcoming");
  return (
    <nav aria-label="Progress" className={cn("rounded-xl border border-border-default bg-bg-surface px-6 py-[18px]", className)}>
      <ol className="flex items-center gap-4">
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <li className="shrink-0" aria-current={i === current ? "step" : undefined}>
              <Step index={i} title={s.title} state={stateOf(i)} />
            </li>
            {i < steps.length - 1 && (
              <li aria-hidden className={cn("h-[2px] min-w-6 flex-1 rounded-full", i < current ? "bg-accent-primary" : "bg-border-default")} />
            )}
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}

export function Step({ index, title, state }: { index: number; title: string; state: StepState }) {
  const n = index + 1;
  return (
    <div className="flex items-center gap-[10px]">
      <span
        className={cn(
          "inline-flex size-[28px] shrink-0 items-center justify-center rounded-full border text-caption-medium tnum",
          state === "complete" && "border-accent-primary bg-accent-primary text-text-on-accent",
          state === "current" && "border-accent-primary bg-accent-primary text-text-on-accent",
          state === "upcoming" && "border-border-default bg-bg-surface-subtle text-text-muted",
          state === "error" && "border-semantic-error-border bg-semantic-error-subtle text-semantic-error",
        )}
      >
        {state === "complete" ? <Check size={16} aria-hidden /> : state === "error" ? <X size={16} aria-hidden /> : n}
      </span>
      <span className="flex flex-col gap-px">
        <span
          className={cn(
            "text-caption-medium uppercase",
            state === "upcoming" ? "text-text-muted" : state === "error" ? "text-semantic-error" : "text-accent-primary",
          )}
        >
          Step {n}
          <span className="sr-only">, {state === "complete" ? "complete" : state === "current" ? "current" : state === "error" ? "has an error" : "not started"}</span>
        </span>
        <span className={cn("text-body-small", state === "upcoming" ? "text-text-muted" : "text-text-primary")}>{title}</span>
      </span>
    </div>
  );
}
