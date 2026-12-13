/**
 * Performance series for the chart cards, built from the Viola dataset (agent pack data/portfolio.md):
 *   monthly returns Jul 2025 – Jun 2026: +1.2, −0.6, +1.5, +0.9, +1.8, +0.4, +1.8, +2.4, −1.1, +3.2, +2.9, +2.8 (%)
 *   → 1-year +18.51% (compounded), YTD +12.5%; benchmark (S&P 500) 1-year +16.41% (2.1pp behind), YTD +10.4%;
 *   value today €48,203.11; dashboard tooltip on 12 Jun 2026: Portfolio €48.2K, S&P 500 €45.1K.
 * Benchmark Jan–Jun 2026 comes from the Dashboards "Monthly returns" card: +1.5, +2.1, −1.2, +2.7, +2.6, +2.3 (→ YTD +10.4%).
 * Jul–Dec 2025 isn't in the dataset: it's the portfolio's shape, scaled so the 1-year total lands on +16.41%.
 * Values ignore deposits (the dataset has no month-end balances); every end point matches the dataset.
 */

export const MONTHS = ["Jun 2025", "Jul 2025", "Aug 2025", "Sep 2025", "Oct 2025", "Nov 2025", "Dec 2025", "Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026"];
import { dataset } from "./dataset";

export const MONTHLY: number[] = [...dataset.performance.monthly];

const compound = (r: number[]) => r.reduce((p, x) => p * (1 + x / 100), 1);

/** Scale factor k so that compound(r × k) − 1 = target. */
function solve(r: number[], target: number) {
  let lo = 0, hi = 3;
  for (let i = 0; i < 60; i++) { const k = (lo + hi) / 2; (compound(r.map((x) => x * k)) - 1 < target ? (lo = k) : (hi = k)); }
  return (lo + hi) / 2;
}

const H1 = MONTHLY.slice(0, 6);
const BENCH_2026: number[] = [...dataset.performance.benchmarkMonthly2026];
const BENCH_MONTHLY = [
  ...H1.map((x) => x * solve(H1, 1.1641 / compound(BENCH_2026) - 1)),
  ...BENCH_2026,
];

const cumulative = (r: number[]) => { const out = [0]; let p = 1; for (const x of r) { p *= 1 + x / 100; out.push(+((p - 1) * 100).toFixed(4)); } return out; };

export type Range = "7d" | "mtd" | "ytd" | "1y" | "all";
const MONTHLY_RANGES: Record<"ytd" | "1y", { labels: string[]; from: number }> = {
  "1y": { labels: MONTHS, from: 0 },
  ytd: { labels: MONTHS.slice(6), from: 6 },
};

/*
 * Daily ranges (7D, MTD). The dataset fixes the ends; the days in between are a smooth path between them
 *:
 *   4 Jun close €47,559.85 → 11 Jun close €48,122.25 (weekly report +€562.40) → 12 Jun €48,203.11 (+€80.86 today)
 *   7D +1.35% vs S&P 500 +0.9%; MTD (29 May close → 12 Jun) +2.8% vs S&P 500 +2.3%.
 * Values ignore the June deposits and the withdrawal, like the monthly series.
 */
const P = dataset.performance;
const DAYS_7D = ["4 Jun", "5 Jun", "8 Jun", "9 Jun", "10 Jun", "11 Jun", "12 Jun"];
const DAYS_MTD = ["29 May", "1 Jun", "2 Jun", "3 Jun", ...DAYS_7D];

/** Grow `start` by `shape` (% per day); the last step is solved so the path lands exactly on `end`. */
function path(start: number, shape: number[], end: number) {
  const out = [start];
  for (const r of shape) out.push(out[out.length - 1] * (1 + r / 100));
  out.push(end);
  return out;
}
const close11 = dataset.portfolio.day.previousClose;
const today = dataset.portfolio.total;
const start7 = P.sevenDay.startValue;
const startMtd = today / (1 + P.mtd.pct / 100);
// portfolio: 29 May → 4 Jun, 4 Jun → 11 Jun, then today
const pMtd = [...path(startMtd, [0.35, -0.2, 0.6], start7), ...path(start7, [0.32, -0.18, 0.41, 0.22], close11).slice(1), today];
// S&P 500 (index level 100 on 29 May): +2.3% MTD, of which +0.9% in the last 7 days
const b4 = 100 * (1 + P.mtd.benchmark / 100) / (1 + P.sevenDay.benchmark / 100);
const bMtd = [...path(100, [0.4, -0.25, 0.5], b4), ...path(b4, [0.2, -0.3, 0.35, 0.25, 0.15], 100 * (1 + P.mtd.benchmark / 100)).slice(1)];

const round = (a: number[], d: number) => a.map((v) => +v.toFixed(d));
const rel = (a: number[]) => round(a.map((v) => (v / a[0] - 1) * 100), 4);
function daily(range: "7d" | "mtd") {
  const from = range === "7d" ? DAYS_MTD.indexOf("4 Jun") : 0;
  const p = pMtd.slice(from), b = bMtd.slice(from);
  const labels = (range === "7d" ? DAYS_7D : DAYS_MTD).map((d) => `${d} 2026`);
  // benchmark in EUR ends on the dashboard tooltip's €45.1K
  const bEur = b.map((v) => (v / b[b.length - 1]) * P.tooltip.benchmark);
  return { value: { portfolio: round(p, 2), benchmark: round(bEur, 2), labels }, performance: { portfolio: rel(p), benchmark: rel(b), labels } };
}

/** Cumulative return (%) from the start of the range, portfolio and benchmark. */
export function performance(range: Range) {
  if (range === "7d" || range === "mtd") return daily(range).performance;
  const r = MONTHLY_RANGES[range === "all" ? "1y" : range];
  return { portfolio: cumulative(MONTHLY.slice(r.from)), benchmark: cumulative(BENCH_MONTHLY.slice(r.from)), labels: r.labels };
}

/** Value (EUR) over the range, ending at today's figures. */
export function value(range: Range) {
  if (range === "7d" || range === "mtd") return daily(range).value;
  const r = MONTHLY_RANGES[range === "all" ? "1y" : range];
  const back = (end: number, rr: number[]) => { const out = [end]; for (let i = rr.length - 1; i >= 0; i--) out.unshift(out[0] / (1 + rr[i] / 100)); return out.map((v) => +v.toFixed(2)); };
  return { portfolio: back(today, MONTHLY.slice(r.from)), benchmark: back(P.tooltip.benchmark, BENCH_MONTHLY.slice(r.from)), labels: r.labels };
}
