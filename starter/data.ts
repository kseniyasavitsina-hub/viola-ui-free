import { dataset as d } from "@/lib/dataset";
import { performance, value } from "@/lib/performance";
import { intradayPath } from "@/lib/portfolio";

/** View models for the starter pages, all derived from lib/dataset.ts. */
export const chartData = {
  "7d": { value: value("7d"), performance: performance("7d") },
  mtd: { value: value("mtd"), performance: performance("mtd"), performanceDigits: 1 },
  ytd: { value: value("ytd"), performance: performance("ytd"), performanceDigits: 1 },
  "1y": { value: value("1y"), performance: performance("1y") },
  all: { value: value("all"), performance: performance("all") },
};
export const trend = (ticker: string, last: number, dayPct: number) => intradayPath(last, dayPct, ticker);
export const watch = [...d.holdings.map((h) => ({ ticker: h.ticker, name: h.name, price: h.last, dayPct: h.dayPct })), ...d.markets.filter((m) => ["GOOGL", "NVDA"].includes(m.ticker)).map((m) => ({ ticker: m.ticker, name: m.name, price: m.price, dayPct: m.dayPct }))];
