import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * sparkline — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): sparkline 369:19677 (4 variants)
 *
 * Figma: 🧩 Table › sparkline (trend=up-2|up-1|down-1|down-2 are drawn examples)
 *   60 × 20. The line is semantic/positive above the starting value and semantic/negative below it,
 *   over chart/spark-tint-positive / -negative, with a dashed chart/baseline at the starting value.
 *   In code you pass the real prices; the colours split at the first value (or `baseline`).
 */

export type SparklineProps = {
  data: number[];
  /** Value the colours split at. Defaults to the first point (the start of the period). */
  baseline?: number;
  width?: number;
  height?: number;
  /** "line" drops the tinted area: the line (green above the start, red below) over the dashed baseline. */
  variant?: "default" | "line";
  /** "split" (Figma): green above the start, red below. "trend": the whole line in the day's colour. */
  tone?: "split" | "trend";
  /** Smooth curve through the points instead of straight segments. */
  smooth?: boolean;
  /** A dot on today's price. */
  endDot?: boolean;
  strokeWidth?: number;
  /** Same vertical scale for every row: show ±spread % around the baseline (so small moves look small). */
  spread?: number;
  className?: string;
  "aria-label"?: string;
};

export function Sparkline({ data, baseline, width = 60, height = 20, variant = "default", tone = "split", smooth, endDot, strokeWidth = 1, spread, className, ...rest }: SparklineProps) {
  const id = React.useId().replace(/:/g, "");
  if (data.length < 2) return null;
  const base = baseline ?? data[0];
  const min = spread ? Math.min(base * (1 - spread / 100), ...data) : Math.min(...data, base);
  const max = spread ? Math.max(base * (1 + spread / 100), ...data) : Math.max(...data, base);
  const pad = 1;
  const y = (v: number) => (max === min ? height / 2 : pad + (1 - (v - min) / (max - min)) * (height - pad * 2));
  const x = (i: number) => (i / (data.length - 1)) * width;
  // rounded so the server and the browser print the same number (avoids hydration warnings)
  const by = +y(base).toFixed(2);
  const pts = data.map((v, i) => [x(i), y(v)] as const);
  // Catmull-Rom → cubic Bézier, tension 1/6, for a smooth line through every point
  const line = smooth
    ? pts.map(([px, py], i) => {
        if (!i) return `M${px.toFixed(2)} ${py.toFixed(2)}`;
        const p0 = pts[i - 2] ?? pts[i - 1], p1 = pts[i - 1], p3 = pts[i + 1] ?? pts[i];
        const c1 = [p1[0] + (px - p0[0]) / 6, p1[1] + (py - p0[1]) / 6], c2 = [px - (p3[0] - p1[0]) / 6, py - (p3[1] - p1[1]) / 6];
        return `C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${px.toFixed(2)} ${py.toFixed(2)}`;
      }).join(" ")
    : pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)}`).join(" ");
  const area = `${line} L${width} ${by.toFixed(2)} L0 ${by.toFixed(2)} Z`;
  const end = data[data.length - 1];
  const up = end >= base;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={rest["aria-label"] ? "img" : undefined}
      aria-label={rest["aria-label"]}
      aria-hidden={rest["aria-label"] ? undefined : true}
      className={cn("shrink-0 overflow-visible", className)}
      data-trend={end >= base ? "up" : "down"}
    >
      <line x1="0" x2={width} y1={by} y2={by} strokeWidth={1} strokeDasharray="2 2" className="stroke-chart-baseline" />
      {tone === "trend" ? (
        <>
          {variant === "default" && <path d={area} className={up ? "fill-chart-spark-tint-positive" : "fill-chart-spark-tint-negative"} />}
          <path d={line} fill="none" strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" className={up ? "stroke-semantic-positive" : "stroke-semantic-negative"} />
        </>
      ) : (
        <>
          <defs>
            <clipPath id={`${id}-up`}><rect x="-2" y="-2" width={width + 4} height={by + 2} /></clipPath>
            <clipPath id={`${id}-down`}><rect x="-2" y={by} width={width + 4} height={height - by + 2} /></clipPath>
          </defs>
          <g clipPath={`url(#${id}-up)`}>
            {variant === "default" && <path d={area} className="fill-chart-spark-tint-positive" />}
            <path d={line} fill="none" strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" className="stroke-semantic-positive" />
          </g>
          <g clipPath={`url(#${id}-down)`}>
            {variant === "default" && <path d={area} className="fill-chart-spark-tint-negative" />}
            <path d={line} fill="none" strokeWidth={strokeWidth} strokeLinejoin="round" strokeLinecap="round" className="stroke-semantic-negative" />
          </g>
        </>
      )}
      {endDot && <circle cx={x(data.length - 1)} cy={+y(end).toFixed(2)} r={strokeWidth + 1} className={up ? "fill-semantic-positive" : "fill-semantic-negative"} />}
    </svg>
  );
}
