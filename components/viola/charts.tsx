"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * Chart primitives — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): Charts 183:5675
 *
 * Figma: 📊 Charts (Charts view=Value|Performance) and 📊 Chart cards.
 *   Lines 2 px: chart/line-portfolio (portfolio) and chart/line-benchmark (benchmark). Never green or red.
 *   Grid: 1 px border/subtle (line charts) or dashed chart/baseline (bar charts); axis text caption/medium text/muted.
 *   Hover: a dashed chart/baseline crosshair, 7 px markers in the series colour with a bg/surface ring,
 *          and a tooltip card (bg/surface, border/default, r8, 8/12 padding, caption/medium).
 *   Donut: inner radius 64 %, 0.04 rad gaps, starts at 12 o'clock, chart/donut-1…5.
 */

function useWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [w, setW] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el); setW(Math.round(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ---------------- line chart ---------------- */

export type LineSeries = { name: string; data: number[]; tone: "portfolio" | "benchmark"; dashed?: boolean; /** Line width, default 2. */ width?: number; /** Draw as steps (a value that changes on set days, e.g. cost basis). */ step?: boolean };

export type LineChartProps = {
  series: LineSeries[];
  labels: string[];
  height?: number;
  /** Formats values in the tooltip and on the y axis. */
  format: (v: number) => string;
  /** Tooltip heading for a point, e.g. the date. */
  pointLabel?: (i: number) => string;
  showYAxis?: boolean;
  /** Round y ticks (0%, +5%, +10%…) with the chart spanning exactly from the lowest to the highest tick. */
  niceTicks?: boolean;
  /** Formats y-axis labels (defaults to `format`). */
  formatAxis?: (v: number) => string;
  /** Smooth curves through the points instead of straight segments. */
  smooth?: boolean;
  /** An 8 px dot at the end of each line (today). */
  endDots?: boolean;
  /** Dates under the chart: true for every label, or a number for at most that many evenly spaced ones. */
  showXAxis?: boolean | number;
  /** Text for an x-axis label (defaults to the label itself), e.g. "5 Jun" for "5 Jun 2026". */
  axisLabel?: (i: number) => string;
  /** Soft fill under the first series. */
  area?: boolean;
  /** Dots on the first series at these points (e.g. buys). */
  markers?: number[];
  /** Keep the tooltip on this point: an index, or "last" (today). Out-of-range indexes snap to the last point. */
  activeIndex?: number | "last";
  "aria-label": string;
  className?: string;
};

const stroke = { portfolio: "stroke-chart-line-portfolio", benchmark: "stroke-chart-line-benchmark" } as const;
const fill = { portfolio: "fill-chart-line-portfolio", benchmark: "fill-chart-line-benchmark" } as const;
const dot = { portfolio: "bg-chart-line-portfolio", benchmark: "bg-chart-line-benchmark" } as const;

export function LineChart({ series, labels, height = 180, format, pointLabel, showYAxis = false, niceTicks, formatAxis, smooth, endDots, showXAxis = false, axisLabel, area, markers, activeIndex, className, ...aria }: LineChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = React.useState<number | null>(null);
  const gid = React.useId().replace(/:/g, "");
  const n = labels.length;
  const all = series.flatMap((s) => s.data);
  const min = Math.min(...all), max = Math.max(...all);
  let lo: number, hi: number, ticks: number[];
  if (niceTicks) {
    // 1 · 2 · 2.5 · 5 × 10ⁿ steps, about four of them across the data
    const rough = (max - min || Math.abs(max) || 1) / 4, mag = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= rough)!;
    // a line that dips a hair below a tick (e.g. −0.1% under 0%) keeps that tick as the floor
    lo = Math.floor(min / step + 0.15) * step; hi = Math.ceil(max / step - 0.05) * step;
    ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, k) => +(hi - k * step).toFixed(6));
  } else {
    const padV = (max - min) * 0.12 || 1;
    lo = min - padV; hi = max + padV;
    ticks = [0, 1, 2, 3, 4].map((k) => lo + ((hi - lo) * (4 - k)) / 4);
  }
  // the measured box is the plot alone (the y axis sits beside it)
  const plotW = Math.max(0, width);
  const x = (i: number) => (n <= 1 ? 0 : (i / (n - 1)) * (plotW - 2) + 1);
  const y = (v: number) => 4 + (1 - (v - lo) / (hi - lo)) * (height - 8);
  const path = (d: number[], step?: boolean) => {
    const p = d.map((v, i) => [x(i), y(v)] as const);
    if (step) return p.map(([px, py], i) => (i ? `H${px.toFixed(1)} V${py.toFixed(1)}` : `M${px.toFixed(1)} ${py.toFixed(1)}`)).join(" ");
    if (!smooth) return p.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
    // Catmull-Rom → cubic Bézier (tension 1/6): a smooth line through every point
    return p.map(([px, py], i) => {
      if (!i) return `M${px.toFixed(1)} ${py.toFixed(1)}`;
      const p0 = p[i - 2] ?? p[i - 1], p1 = p[i - 1], p3 = p[i + 1] ?? p[i];
      return `C${(p1[0] + (px - p0[0]) / 6).toFixed(1)} ${(p1[1] + (py - p0[1]) / 6).toFixed(1)} ${(px - (p3[0] - p1[0]) / 6).toFixed(1)} ${(py - (p3[1] - p1[1]) / 6).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
    }).join(" ");
  };
  const pinned = activeIndex === undefined ? null : activeIndex === "last" ? n - 1 : Math.max(0, Math.min(n - 1, activeIndex));
  // a hover index from a longer range (e.g. 1Y → YTD) must not outlive the switch
  const active = hover !== null && hover < n ? hover : pinned;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  }

  return (
    <div className={cn("relative w-full", className)}>
      <div className="flex">
        <div ref={ref} className="relative min-w-0 flex-1" style={{ height }}>
          {width > 0 && (
            <svg width={plotW} height={height} role="img" aria-label={aria["aria-label"]} onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="block touch-none overflow-visible">
              <defs>
                {/* the area fades in over the first 6% so its left edge never reads as a vertical line on tinted cards */}
                <linearGradient id={`${gid}-f`} x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stopColor="#fff" stopOpacity="0" /><stop offset="6%" stopColor="#fff" stopOpacity="1" /></linearGradient>
                <mask id={`${gid}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={plotW} height={height}><rect x={0} y={0} width={plotW} height={height} fill={`url(#${gid}-f)`} /></mask>
                <linearGradient id={`${gid}-a`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-line-portfolio)" style={{ stopOpacity: "var(--chart-area-top, 0.16)" }} />
                  <stop offset="100%" stopColor="var(--chart-line-portfolio)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {ticks.map((t, k) => <line key={k} x1={0} x2={plotW} y1={y(t)} y2={y(t)} strokeWidth={1} className="stroke-border-subtle" />)}
              {area && series[0] && <path d={`${path(series[0].data, series[0].step)} L${x(n - 1)} ${height} L${x(0)} ${height} Z`} fill={`url(#${gid}-a)`} mask={`url(#${gid}-m)`} />}
              {[...series].reverse().map((s) => (
                <path key={s.name} d={path(s.data, s.step)} fill="none" strokeWidth={s.width ?? 2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dashed ? "4 4" : undefined} className={stroke[s.tone]} />
              ))}
              {markers && series[0] && markers.map((i) => <circle key={`m${i}`} cx={x(i)} cy={y(series[0].data[i])} r={3.5} strokeWidth={1.5} className={cn(fill[series[0].tone], "stroke-bg-surface")} />)}
              {endDots && series.map((s) => <circle key={s.name} cx={x(n - 1)} cy={+y(s.data[n - 1]).toFixed(1)} r={4} className={fill[s.tone]} />)}
              {active !== null && (
                <>
                  <line x1={x(active)} x2={x(active)} y1={0} y2={height} strokeWidth={1} strokeDasharray="3 3" className="stroke-chart-baseline" />
                  {series.map((s) => <circle key={s.name} cx={x(active)} cy={y(s.data[active])} r={3.5} strokeWidth={1.8} className={cn(fill[s.tone], "stroke-bg-surface")} />)}
                </>
              )}
            </svg>
          )}
          {active !== null && width > 0 && (
            <div
              role="status"
              className="pointer-events-none absolute z-10 flex min-w-[140px] flex-col gap-[6px] whitespace-nowrap rounded-md border border-border-default bg-bg-surface px-3 py-2 shadow-floating"
              style={{ ...(x(active) > plotW / 2 ? { right: Math.max(0, plotW - x(active) + 12) } : { left: x(active) + 12 }), top: Math.max(0, Math.min(...series.map((s) => y(s.data[active]))) - 86) }}
            >
              <div className="text-caption-medium text-text-muted">{pointLabel ? pointLabel(active) : labels[active]}</div>
              {series.map((s) => (
                <div key={s.name} className="flex items-center justify-between gap-4 text-caption-medium">
                  <span className="inline-flex items-center gap-[6px] text-text-secondary"><span className={cn("size-[6px] shrink-0 rounded-full", dot[s.tone])} />{s.name}</span>
                  <span className="tnum text-text-primary">{format(s.data[active])}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {showYAxis && (
          <div className="relative w-[48px] shrink-0" style={{ height }} aria-hidden>
            {ticks.map((t, k) => <span key={k} className="absolute right-0 -translate-y-1/2 text-caption-medium tnum text-text-muted" style={{ top: y(t) }}>{(formatAxis ?? format)(t)}</span>)}
          </div>
        )}
      </div>
      {showXAxis !== false && width > 0 && (() => {
        // Every label when they fit (≥ 72 px apart); otherwise every k-th, counted back from today so the gaps are even.
        const max = showXAxis === true ? n : Math.max(2, Math.min(showXAxis, Math.floor(plotW / 90) || 2));
        const fitsAll = showXAxis === true || plotW / Math.max(1, n - 1) >= 72;
        const step = fitsAll ? 1 : Math.ceil((n - 1) / (max - 1));
        const idx: number[] = [];
        for (let i = n - 1; i >= 0; i -= step) idx.unshift(i);
        if (idx[0] !== 0 && idx[0] >= step / 2 && x(idx[0]) > 56) idx.unshift(0);
        return (
          <div className="relative mt-2 h-[16px] text-caption-medium tnum text-text-muted" style={{ width: plotW }} aria-hidden>
            {idx.map((i) => (
              <span key={i} className="absolute top-0 whitespace-nowrap"
                style={i === 0 ? { left: 0 } : i === n - 1 ? { right: 0 } : { left: x(i), transform: "translateX(-50%)" }}>
                {axisLabel ? axisLabel(i) : labels[i]}
              </span>
            ))}
          </div>
        );
      })()}
    </div>
  );
}

/* ---------------- donut ---------------- */

export type DonutSegment = { label: string; value: number; color: 1 | 2 | 3 | 4 | 5 };

const donutFill = { 1: "fill-chart-donut-1", 2: "fill-chart-donut-2", 3: "fill-chart-donut-3", 4: "fill-chart-donut-4", 5: "fill-chart-donut-5" } as const;
export const donutDot = { 1: "bg-chart-donut-1", 2: "bg-chart-donut-2", 3: "bg-chart-donut-3", 4: "bg-chart-donut-4", 5: "bg-chart-donut-5" } as const;

export function Donut({ segments, size = 132, inner = 0.64, gap = 0.04, center, "aria-label": label }: { segments: DonutSegment[]; size?: number; inner?: number; gap?: number; center?: React.ReactNode; "aria-label": string }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const R = size / 2, r = R * inner;
  let a = -Math.PI / 2;
  const arc = (a0: number, a1: number) => {
    const p = (ang: number, rad: number) => `${(R + rad * Math.cos(ang)).toFixed(2)} ${(R + rad * Math.sin(ang)).toFixed(2)}`;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M${p(a0, R)} A${R} ${R} 0 ${large} 1 ${p(a1, R)} L${p(a1, r)} A${r} ${r} 0 ${large} 0 ${p(a0, r)} Z`;
  };
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} role="img" aria-label={label}>
        {segments.map((s) => {
          const sweep = (s.value / total) * Math.PI * 2;
          const a0 = a + gap / 2, a1 = a + sweep - gap / 2; a += sweep;
          return a1 > a0 ? <path key={s.label} d={arc(a0, a1)} className={donutFill[s.color]} /> : null;
        })}
      </svg>
      {center && <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
    </div>
  );
}

/* ---------------- bar chart ---------------- */

export type Bar = { label: string; value: number; color: 1 | 2 | 3 | 4 | 5 };
const barBg = donutDot;

export function BarChart({ bars, height = 176, ticks, format, "aria-label": label }: { bars: Bar[]; height?: number; ticks: number[]; format: (v: number) => string; "aria-label": string }) {
  const max = Math.max(...ticks);
  const plotH = height - 26;
  return (
    <div role="img" aria-label={label} className="relative w-full" style={{ height }}>
      {ticks.map((t) => (
        <div key={t} className="absolute inset-x-0 flex items-center gap-2" style={{ top: plotH - (t / max) * plotH - 7 }} aria-hidden>
          <span className="w-[32px] shrink-0 text-caption-medium tnum text-text-muted">{format(t)}</span>
          <span className="h-0 flex-1 border-t border-dashed border-chart-baseline" />
        </div>
      ))}
      <div className="absolute bottom-0 left-[40px] right-0 flex items-end justify-around" style={{ height: height }}>
        {bars.map((b) => (
          <div key={b.label} className="flex w-[36px] flex-col items-center gap-2">
            <span className={cn("w-full rounded-t-sm", barBg[b.color])} style={{ height: (b.value / max) * plotH }} title={`${b.label} ${format(b.value)}`} />
            <span className="h-[18px] text-caption-medium text-text-secondary">{b.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
