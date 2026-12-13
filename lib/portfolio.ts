/**
 * Compatibility layer over lib/dataset.ts (the full typed dataset). New code should import from "@/lib/dataset".
 */
import { dataset, eur, num, pct, signed } from "./dataset";

export type { Holding } from "./dataset";
export const holdings = dataset.holdings.map((h) => ({ ...h, position: h.shares }));
export const portfolio = {
  total: dataset.portfolio.total,
  holdingsValue: dataset.portfolio.invested,
  cash: dataset.portfolio.cash.total,
  dayPnl: dataset.portfolio.day.pnl,
  dayPct: dataset.portfolio.day.pct,
  previousClose: dataset.portfolio.day.previousClose,
  unrealised: dataset.portfolio.unrealised,
  unrealisedPct: dataset.portfolio.unrealisedPct,
};
export const assetClasses = dataset.portfolio.assetClass;
export const watchlist = [
  { ticker: "VWCE", name: "Vanguard FTSE All-World", last: 166.5, dayPct: 0.37 },
  { ticker: "CSPX", name: "iShares Core S&P 500", last: 579.92, dayPct: 0.1 },
  { ticker: "ASML", name: "ASML Holding NV", last: 840.39, dayPct: -0.35 },
  { ticker: "MSFT", name: "Microsoft Corp", last: 525.51, dayPct: 0.13 },
  { ticker: "GOOGL", name: "Alphabet Inc.", last: 358.0, dayPct: -0.42 },
];
export const fmt = num;
export { pct, signed, eur };

/**
 * Illustrative intraday path for a sparkline: starts at the previous close and ends at the last price,
 * so the end point and the colour always agree with the day change. The points in between are shape only:
 * pass the ticker as `seed` for a realistic, per-instrument path (or an array of 0–1 steps for a fixed shape).
 */
export function intradayPath(last: number, dayPct: number, seed: string | number[] = "", points = 40) {
  const prev = last / (1 + dayPct / 100);
  if (Array.isArray(seed)) return seed.map((t) => +(prev + (last - prev) * t).toFixed(4));
  // A day of trading drawn as a random walk pinned at both ends (a Brownian bridge): it starts at the previous
  // close and ends exactly on today's price. Seeded by the ticker, so every instrument has its own shape and the
  // server and the browser draw the same one. The wiggle scales with the size of the day's move.
  const n = points;
  let h = 2166136261;
  for (const c of seed || String(last)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rand = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
  const sigma = (Math.max(Math.abs(dayPct), 0.3) * 0.32) / Math.sqrt(n); // % per step
  const walk = [0];
  for (let i = 1; i <= n; i++) walk.push(walk[i - 1] + gauss() * sigma);
  return walk.map((w, i) => {
    const pctAt = w - (i / n) * walk[n] + (i / n) * dayPct;
    return +(prev * (1 + pctAt / 100)).toFixed(4);
  });
}
