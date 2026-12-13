"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, PieChart } from "lucide-react";
import { Button } from "@/components/viola/button";
import { cn } from "@/lib/cn";
import { dataset as d, eur, variant } from "@/lib/dataset";
import { CardTitle, PCard } from "./portfolio-page";
import { useStarter } from "./shell";

/**
 * The Portfolio dashboard for an account that holds nothing yet — Figma 🖥️ States › Empty portfolio — New customer
 * (2545:2) and Cash only (2545:438). Figures come from the dataset variant (€0.00, or €1,000.00 cash deposited
 * 3 Jun 2026). Neutral colours only: no green or red without P&L.
 */
export function EmptyDashboard() {
  const router = useRouter();
  const { openDeposit } = useStarter();
  const cashOnly = variant() === "cash";
  const cash = d.portfolio.cash.total;
  const steps: { t: string; s: string; done: boolean; action?: React.ReactNode }[] = [
    { t: "Verify your identity", s: "Done", done: true },
    { t: "Make a first deposit", s: cashOnly ? "Done" : "SEPA transfer from your bank. Usually arrives the same day.", done: cashOnly, action: <Button size="sm" onClick={openDeposit}>Deposit</Button> },
    { t: "Place a first order", s: "Browse ETFs and shares, or search by name, ticker or ISIN.", done: false, action: <Button size="sm" variant={cashOnly ? "primary" : "secondary"} onClick={() => router.push("/markets")}>Explore markets</Button> },
    { t: "Set up a recurring investment", s: "Invest automatically from €25 a month.", done: false, action: <Button size="sm" variant="secondary" onClick={() => router.push("/dashboard/recurring/new")}>Set up a plan</Button> },
  ];
  const done = steps.filter((x) => x.done).length;
  const next = steps.findIndex((x) => !x.done);

  return (
    <>
      <div className="grid gap-4 @xl:grid-cols-3">
        {([["Portfolio value", eur(d.portfolio.total), cashOnly ? `Holdings ${eur(0)} · Cash ${eur(cash)}` : "No holdings or cash yet"], ["Day P&L", eur(0), cashOnly ? "Cash doesn't change in value" : "No positions yet"], ["Unrealised P&L", eur(0), cashOnly ? "No positions yet" : "Appears after your first buy"]] as const).map(([k, v, n]) => (
          <PCard key={k} className="flex flex-col gap-1 p-4"><span className="text-caption-medium uppercase text-text-muted">{k}</span><span className="text-subheading-stat tnum text-text-primary">{v}</span><span className="text-caption-default text-text-secondary">{n}</span></PCard>
        ))}
      </div>

      <PCard className="flex flex-col gap-2 p-5">
        <CardTitle title="Getting started" subtitle="Four steps to your first investment" action={
          <div className="flex w-[140px] flex-col items-end gap-2"><span className="text-caption-default text-text-secondary">Account setup · {done} of 4</span><span className="h-[4px] w-full overflow-hidden rounded-full bg-bg-surface-subtle"><span className="block h-full rounded-full bg-accent-primary" style={{ width: `${done * 25}%` }} /></span></div>
        } />
        <ol className="flex flex-col divide-y divide-border-subtle">
          {steps.map((x, i) => (
            <li key={x.t} className="flex items-center gap-4 py-4">
              <span className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full text-caption-medium", x.done ? "bg-accent-primary text-text-on-accent" : i === next ? "border border-accent-primary text-text-link" : "border border-border-default text-text-muted")}>{x.done ? <Check size={12} aria-hidden /> : i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col"><span className="text-label-strong text-text-primary">{x.t}</span><span className="text-caption-default text-text-secondary">{x.s}</span></span>
              {x.done ? <span className="inline-flex items-center gap-1 rounded-sm border border-accent-primary-border bg-accent-primary-subtle px-2 py-[2px] text-caption-medium text-text-link"><Check size={12} aria-hidden />Done</span> : x.action}
            </li>
          ))}
        </ol>
      </PCard>

      <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <PCard className="flex flex-col gap-4 p-5">
          <CardTitle title="Allocation" subtitle="By position, including cash." />
          {/* Donut and note sit in the middle of whatever height the row gives the card */}
          <div className="flex flex-1 flex-col justify-center gap-4">
          <div className="relative mx-auto size-[144px] rounded-full border-[24px] border-bg-surface-subtle" role="img" aria-label={cashOnly ? "Allocation: cash 100%" : "Allocation: nothing yet"}>
            <span className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-caption-medium uppercase text-text-muted">Total</span><span className="text-label-strong tnum text-text-primary">{eur(d.portfolio.total)}</span></span>
          </div>
          {cashOnly
            ? <div className="flex items-center gap-2 text-body-small"><span className="size-2 rounded-full bg-chart-baseline" aria-hidden /><span className="flex-1 text-text-primary">Cash</span><span className="tnum text-text-secondary">100.0%</span><span className="w-[96px] text-right tnum text-text-primary">{eur(cash)}</span></div>
            : <p className="text-center text-body-small-regular text-text-secondary">Nothing to allocate yet. Your positions and cash will show here, split by holding.</p>}
          </div>
        </PCard>
        <PCard className="flex flex-col gap-4 p-5">
          <CardTitle title="Performance" subtitle="Portfolio value against the S&P 500." />
          <div className="flex flex-col gap-1"><span className="text-heading-page tnum text-text-primary">{eur(d.portfolio.total)}</span><span className="text-caption-default text-text-secondary">{cashOnly ? `Deposited ${eur(cash)} on 3 Jun 2026. Not invested yet.` : "No history yet. Your first deposit starts the chart."}</span></div>
          <div className="relative flex h-[160px] flex-col justify-between border-b border-accent-primary">
            {[0, 1, 2, 3].map((i) => <span key={i} className="h-px bg-border-subtle" />)}
            <span className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1 text-center"><span className="bg-bg-surface px-3 text-label-strong text-text-primary">Your portfolio value will appear here</span><span className="bg-bg-surface px-3 text-caption-default text-text-secondary">{cashOnly ? "It starts moving with your first investment." : "It starts with your first deposit."}</span></span>
          </div>
          <dl className="grid grid-cols-5 gap-3 border-t border-border-subtle pt-4 text-body-small">
            {([["Positions", "0"], ["Invested", eur(0)], ["Cash", eur(cash)], ["Best today", "—"], ["Benchmark", "—"]] as const).map(([k, v]) => <div key={k} className="flex flex-col gap-1"><dt className="text-caption-medium uppercase text-text-muted">{k}</dt><dd className="tnum text-text-primary">{v}</dd></div>)}
          </dl>
        </PCard>
      </div>

      <PCard className="flex flex-col gap-4 p-5">
        <CardTitle title="Holdings" subtitle={`Positions and cash across account ${d.account.id}.`} />
        <div className="flex flex-col items-center gap-2 px-6 py-[48px] text-center">
          <span className="inline-flex size-[36px] items-center justify-center rounded-lg border border-border-default text-icon-muted"><PieChart size={16} aria-hidden /></span>
          <span className="text-title-card text-text-primary">{cashOnly ? "You haven't invested yet" : "No holdings yet"}</span>
          <span className="max-w-[320px] text-body-small-regular text-text-secondary">{cashOnly ? `${eur(cash)} is ready to invest. Your first buy shows up here with its value and return.` : "Your first buy shows up here with its value and return."}</span>
          <Button size="sm" className="mt-2" onClick={() => router.push("/markets")}>Explore markets</Button>
        </div>
      </PCard>
    </>
  );
}

/** A Portfolio tab with nothing to show yet (performance, income, insights…). */
export function EmptyTab({ icon: Icon = PieChart, title, description, action }: { icon?: React.ComponentType<{ size?: number }>; title: string; description: string; action?: { label: string; href?: string; onClick?: () => void } }) {
  const router = useRouter();
  return (
    <PCard className="flex flex-col items-center gap-2 px-6 py-[56px] text-center">
      <span className="inline-flex size-[36px] items-center justify-center rounded-lg border border-border-default text-icon-muted"><Icon size={16} /></span>
      <span className="text-title-card text-text-primary">{title}</span>
      <span className="max-w-[420px] text-body-small-regular text-text-secondary">{description}</span>
      {action && <Button size="sm" className="mt-2" onClick={action.onClick ?? (() => router.push(action.href!))}>{action.label}</Button>}
    </PCard>
  );
}
