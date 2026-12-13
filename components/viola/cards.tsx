"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { ButtonGroup } from "./button-group";
import { RangeTabs } from "./range-tabs";
import { Button } from "./button";
import { Sparkline } from "./sparkline";
import { CellNumber, CellTwoRow, Table } from "./table";
import { BarChart, Donut, LineChart, donutDot, type Bar, type DonutSegment } from "./charts";

/**
 * Chart cards — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): Charts 183:5675 (view=Value|Performance); the other cards are frames on 📊 Chart cards
 *
 * Figma: 📊 Charts › Charts (view=Value|Performance) and 📊 Chart cards (asset-allocation-card, holdings-value-card,
 *        watchlist-card). Every card: bg/surface, 1 px border/default, r12, 16 L/R · 20 T · 24 B padding, title/card heading.
 * Figures come from the props — pass the dataset (lib/portfolio, lib/performance) so every card agrees with the others.
 */

export function Card({ title, action, children, className, ...rest }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-xl border border-border-default bg-bg-surface px-4 pb-6 pt-5", className)} {...rest}>
      {(title || action) && (
        <div className="flex min-h-[28px] items-center justify-between gap-3">
          {title && <h3 className="text-title-card text-text-primary">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/* ---------- Charts (view=Value|Performance) ---------- */

export type ChartRange = "7d" | "mtd" | "ytd" | "1y" | "all";
export type ChartData = { labels: string[]; portfolio: number[]; benchmark: number[] };

export type PortfolioChartCardProps = {
  /** The day's change in money (e.g. "+€80.86"), shown with the percentage in the styled heroes. */
  dayPnl?: string;
  /** Value view: today's total and day change. */
  total: string;
  dayChange: string;
  /** Data per range and view. Ranges without data are shown disabled. */
  data: Partial<Record<ChartRange, { value: ChartData; performance: ChartData; performanceDigits?: number }>>;
  benchmarkName?: string;
  defaultRange?: ChartRange;
  defaultView?: "value" | "performance";
  /** Tooltip heading for the last point, e.g. "12 Jun 2026". */
  lastPointLabel?: string;
  activeIndex?: number | "last";
  /** A few dates under the chart (every point when they fit, else at most 6, evenly spaced). Off in the Figma frame; on in the starter app. */
  showDates?: boolean;
};

const rangeLabels: Record<ChartRange, string> = { "7d": "7D", mtd: "MTD", ytd: "YTD", "1y": "1Y", all: "All" };
const eurK = (v: number) => `€${(v / 1000).toFixed(1)}K`;
const pctS = (v: number, d = 2) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}%`;

export function PortfolioChartCard({ total, dayChange, dayPnl, data, benchmarkName = "S&P 500", defaultRange = "1y", defaultView = "value", lastPointLabel, activeIndex, showDates }: PortfolioChartCardProps) {
  const [view, setView] = React.useState<"value" | "performance">(defaultView);
  const [range, setRange] = React.useState<ChartRange>(defaultRange);
  const d = data[range];
  const series = d ? (view === "value" ? d.value : d.performance) : null;
  const digits = d?.performanceDigits ?? 2;
  const pEnd = d?.performance.portfolio.at(-1) ?? 0, bEnd = d?.performance.benchmark.at(-1) ?? 0;
  // the gap between the two figures as shown (12.5% − 10.4% = 2.1pp), not between unrounded values
  const pp = +(+pEnd.toFixed(digits) - +bEnd.toFixed(digits)).toFixed(1);
  const axisLabel = (i: number) => {
    // days: "5 Jun"; months: the year only on the first and last date ("Dec 2025 · Feb · … · Jun 2026")
    const l = series!.labels[i], last = series!.labels.length - 1;
    return /^\d/.test(l) || (i !== 0 && i !== last) ? l.replace(/ \d{4}$/, "") : l;
  };
  const negative = dayChange.startsWith("−");
  return (
    <section data-hero="" className="flex flex-col gap-6 rounded-xl border border-border-default bg-bg-surface px-4 pb-6 pt-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-[6px]">
          <span className="text-body-small text-text-secondary">{view === "value" ? "Total Balance (EUR)" : "Cumulative Return (TWR)"}</span>
          <span className="flex items-baseline gap-2">
            <span className="text-display-hero tnum text-text-primary">{view === "value" ? total : pctS(pEnd, digits)}</span>
            {view === "value" ? (
              <span className={cn("text-body-strong tnum", negative ? "text-semantic-negative" : "text-semantic-positive")}>{dayChange}</span>
            ) : (
              <span className={cn("text-body-strong tnum", pp < 0 ? "text-semantic-negative" : "text-semantic-positive")}>{`${pp >= 0 ? "+" : "−"}${Math.abs(pp).toFixed(1)}pp vs ${benchmarkName}`}</span>
            )}
          </span>
        </div>
        <ButtonGroup aria-label="Chart view" value={view} onValueChange={setView} options={[{ value: "value", label: "Value" }, { value: "performance", label: "Performance" }]} />
      </div>
      <div className="flex flex-col gap-6">
        {series && (
          <LineChart
            aria-label={`${view === "value" ? "Portfolio value" : "Cumulative return"} against ${benchmarkName}, ${rangeLabels[range]}`}
            labels={series.labels}
            series={[{ name: "Portfolio", tone: "portfolio", data: series.portfolio }, { name: benchmarkName, tone: "benchmark", data: series.benchmark }]}
            format={view === "value" ? eurK : (v) => pctS(v, digits)}
            pointLabel={(i) => (i === series.labels.length - 1 && lastPointLabel ? lastPointLabel : series.labels[i])}
            activeIndex={activeIndex}
            showXAxis={showDates ? 6 : false}
            axisLabel={axisLabel}
          />
        )}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <RangeTabs aria-label="Chart range" value={range} onValueChange={setRange}
            options={(Object.keys(rangeLabels) as ChartRange[]).map((r) => ({ value: r, label: rangeLabels[r], disabled: !data[r] }))} />
        </div>
      </div>
    </section>
  );
}

/* ---------- asset-allocation-card ---------- */

export type AllocationRow = DonutSegment & { detail?: string; amount: string; share: string };

/** `compact` stacks the donut over the legend for a 320 px rail. */
export function AllocationCard({ title = "Asset allocation", rows, action, compact }: { title?: string; rows: AllocationRow[]; action?: React.ReactNode; compact?: boolean }) {
  return (
    <Card title={title} action={action}>
      <div className={compact ? "flex flex-col items-center gap-5" : "flex items-center gap-[60px] px-[22px] py-[22px]"}>
        <Donut segments={rows} aria-label={rows.map((r) => `${r.label} ${r.share}`).join(", ")} />
        <ul className={cn("flex flex-1 flex-col gap-[14px]", compact ? "w-full" : "min-w-[240px]")}>
          {rows.map((r) => (
            <li key={r.label} className="flex items-start gap-2">
              <span className={cn("mt-[5px] size-2 shrink-0 rounded-full", donutDot[r.color])} aria-hidden />
              <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className="text-body-small text-text-primary">{r.label}</span>
                {r.detail && <span className="text-caption-medium text-text-muted">{r.detail}</span>}
              </span>
              <span className="flex flex-col items-end gap-[2px]">
                <span className="text-number-table tnum text-text-primary">{r.amount}</span>
                <span className="text-caption-medium tnum text-text-secondary">{r.share}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/* ---------- holdings-value-card ---------- */

export function HoldingsValueCard({ title = "Value by holding", bars, ticks, format }: { title?: string; bars: Bar[]; ticks: number[]; format: (v: number) => string }) {
  return (
    <Card title={title}>
      <BarChart bars={bars} ticks={ticks} format={format} aria-label={bars.map((b) => `${b.label} ${format(b.value)}`).join(", ")} />
    </Card>
  );
}

/* ---------- watchlist-card ---------- */

export type WatchRow = { ticker: string; name: string; price: string; day: string; trend: number[] };

/** `compact` stacks price over day change, for a 320 px rail (as on the Portfolio screen). */
export function WatchlistCard({ title = "Watchlist", rows, onViewAll, compact }: { title?: string; rows: WatchRow[]; onViewAll?: () => void; compact?: boolean }) {
  return (
    <section className="flex flex-col gap-[14px] rounded-xl border border-border-default bg-bg-surface pb-4 pt-5">
      <div className="flex h-[28px] items-center justify-between px-4">
        <h3 className="text-title-card text-text-primary">{title}</h3>
        <Button size="sm" variant="secondary" onClick={onViewAll}>View all</Button>
      </div>
      <Table
        caption={title}
        hideHeader
        fixed
        rows={rows}
        rowKey={(r) => r.ticker}
        columns={compact ? [
          { key: "i", header: <span className="sr-only">Instrument</span>, cell: (r) => <CellTwoRow title={r.ticker} subtitle={r.name} /> },
          { key: "t", header: <span className="sr-only">Today</span>, width: 84, align: "center", cell: (r) => <Sparkline data={r.trend} /> },
          { key: "p", header: <span className="sr-only">Price and day change</span>, width: 96, align: "right", cell: (r) => <span className="flex flex-col items-end gap-px"><CellNumber value={r.price} /><span className={cn("text-caption-medium tnum", r.day.startsWith("−") ? "text-semantic-negative" : "text-semantic-positive")}>{r.day}</span></span> },
        ] : [
          { key: "i", header: <span className="sr-only">Instrument</span>, cell: (r) => <CellTwoRow title={r.ticker} subtitle={r.name} /> },
          { key: "t", header: <span className="sr-only">Today</span>, width: 92, align: "center", cell: (r) => <Sparkline data={r.trend} /> },
          { key: "p", header: <span className="sr-only">Price</span>, width: 84, align: "right", cell: (r) => <CellNumber value={r.price} /> },
          { key: "d", header: <span className="sr-only">Day</span>, width: 80, align: "right", cell: (r) => <CellNumber pnl value={r.day} /> },
        ]}
      />
    </section>
  );
}

/* ---------- right-rail lists (Portfolio dashboard: watchlist-card, crypto-card) ---------- */

export type InstrumentRow = { ticker: string; name: string; price: string; day: string; /** Day change in price units (e.g. "+3.12"), shown before the % from 1024 px. */ change?: string; trend?: number[] };

/**
 * A titled list for the right rail (420 px from 1024, 300 px below): 60 px rows with a border/subtle line, a 4 px bar (2 px in from the edge, 2 px gaps between rows: 1 px each side) on the
 * left edge (green up / red down today), instrument (body/emphasis + caption/default), then price and day change side by side
 * in number/table (change green/red by sign). No sparklines. No card chrome: the rail is the surface.
 * `trend` is accepted and ignored, so older callers keep working.
 */
export function InstrumentList({ title, action, rows, onSelect, selectLabel = "Trade" }: {
  title: string; action?: React.ReactNode; rows: InstrumentRow[];
  /** Makes each row a button, e.g. to open the order ticket. The hover fill runs edge to edge across a 24 px-padded rail. */
  onSelect?: (ticker: string) => void;
  /** Start of each row's accessible name: "Trade AAPL". */
  selectLabel?: string;
}) {
  return (
    <section className="flex flex-col">
      <div className="flex items-center justify-between pb-4">
        <h3 className="flex min-h-[26px] items-center text-title-card text-text-primary">{title}</h3>
        {action}
      </div>
      <ul className="[&>li:has(+li>button:hover)>button]:after:opacity-0">
        {rows.map((r) => {
          const down = r.day.startsWith("−");
          const content = (
            <>
              {/* day direction bar on the left edge (green up, red down), like a broker watchlist */}
              <span aria-hidden className={cn("absolute bottom-px left-[2px] top-px w-[3px] rounded-[1px]", down ? "bg-semantic-negative" : "bg-semantic-positive")} />
              <span className="min-w-0 flex-1 pr-4"><CellTwoRow title={r.ticker} subtitle={r.name} /></span>
              <span className="w-[92px] shrink-0 text-right text-number-table tnum text-text-primary lg:w-[96px]">{r.price}</span>
              {r.change && <span className={cn("hidden w-[68px] shrink-0 text-right text-number-table tnum lg:block", down ? "text-semantic-negative" : "text-semantic-positive")}>{r.change}</span>}
              <span className={cn("w-[64px] shrink-0 text-right text-number-table tnum lg:w-[68px]", down ? "text-semantic-negative" : "text-semantic-positive")}>{r.day}</span>
            </>
          );
          return (
            <li key={r.ticker} className={onSelect ? undefined : "border-b border-border-subtle"}>
              {onSelect ? (
                // The divider is drawn inside the button (inset 24 px), so the hover fill covers it instead of
                // showing it as a stroke; the row above hides its divider too.
                <button type="button" onClick={() => onSelect(r.ticker)} aria-label={`${selectLabel} ${r.ticker}, ${r.name}, ${r.price}, ${r.day} today`}
                  className="relative -mx-6 flex h-[60px] w-[calc(100%+48px)] items-center px-6 text-left outline-none transition-colors after:absolute after:inset-x-6 after:bottom-0 after:h-px after:bg-border-subtle hover:bg-bg-hover hover:after:opacity-0 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent-primary">
                  {content}
                </button>
              ) : <div className="relative -mx-6 flex h-[60px] items-center px-6">{content}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
