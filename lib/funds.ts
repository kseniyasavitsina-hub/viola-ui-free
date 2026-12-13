/**
 * Fund pages data — Viola UI. Taken as-is from the Figma 🖥️ Fund frames (UI Kit file read 8 Dec 2026):
 *   Overview 196:2249 · Position 2476:1671 · Fundamentals 230:4597 · Holdings 249:4728 · Performance 249:3165 · News 269:2331
 *   Overview — Not held 2607:3026 · Compare — EUNL vs VWCE 2608:3129
 * Position figures (shares, value, cost, P&L, weight) come from lib/dataset.ts, never from here.
 * Corrections against Figma: VWCE's Day P&L is its own +€80.34 (Figma showed the portfolio's +€80.86);
 * "Held" is counted to today, 12 Jun 2026; dates are written "2 Jun 2025", "12 Jun".
 */
import { dataset as d, type ISODate } from "./dataset";

export type FundTicker = "VWCE" | "EUNL";

export type TaxLot = { date: ISODate; shares: number; price: number; cost: number };
export type Txn = { date: ISODate; order: string; shares: number; price: number; commission: number };
export type NewsItem = { source: string; title: string; body: string; date: ISODate };

type Fund = {
  ticker: FundTicker;
  name: string;
  short: string;
  isin: string;
  exchange: string;
  price: number;
  change: number;
  pct: number;
  bid: number; bidSize: number; ask: number; askSize: number;
  open: number; prevClose: number; dayLow: number; dayHigh: number; low52: number; high52: number; volume: string; avgVolume: string;
  about: string;
  objective?: string;
  facts: { ter: number; size: string; replication: string; distribution: string; domicile: string; holdings: string; inception: string; geo?: string; cap?: string };
  site: { label: string; url: string };
  /** Anchors for the price history (close on that day). */
  anchors: [ISODate, number][];
};

const justetf = (isin: string) => `https://www.justetf.com/en/etf-profile.html?isin=${isin}`;

export const funds: Record<FundTicker, Fund> = {
  VWCE: {
    ticker: "VWCE", name: "Vanguard FTSE All-World UCITS ETF (Acc)", short: "Vanguard FTSE All-World", isin: "IE00BK5BQT80", exchange: "XETRA · EUR",
    price: 166.5, change: 0.61, pct: 0.37, bid: 166.48, bidSize: 980, ask: 166.52, askSize: 1240,
    open: 165.9, prevClose: 165.89, dayLow: 165.89, dayHigh: 166.84, low52: 141.2, high52: 167.1, volume: "241K", avgVolume: "652K",
    about: "Tracks the FTSE All-World Index — around 3,600 large and mid-cap companies across developed and emerging markets. Dividends are automatically reinvested (accumulating share class). One fund, the whole world.",
    objective: "The Fund seeks to track the FTSE All-World Index, comprising large- and mid-cap stocks across developed and emerging markets. It invests in a representative sample of Index constituents and remains fully invested except in extraordinary conditions.",
    facts: { ter: 0.22, size: "€14.2B", replication: "Physical (sampling)", distribution: "Accumulating", domicile: "Ireland", holdings: "3,600+", inception: "Jul 2019", geo: "Global", cap: "Broad Market" },
    site: { label: "vanguard.com", url: "https://www.vanguard.com" },
    anchors: [
      ["2019-07-23", 72.4], // since inception +129.97%
      ["2021-06-11", 95.44], // 5 years +74.46%
      ["2023-06-12", 101.84], // 3 years +63.48%
      ["2025-01-14", 138.4], ["2025-06-02", 142.1], ["2025-06-12", 141.5], ["2025-06-20", 141.2], ["2025-10-01", 147.6], ["2025-12-31", 151.84], ["2026-01-02", 151.84], ["2026-04-01", 157.1],
      ["2026-05-12", 164.53], ["2026-06-04", 166.5], ["2026-06-05", 165.8], ["2026-06-08", 167.1], ["2026-06-09", 164.7], ["2026-06-10", 165.3], ["2026-06-11", 165.89], ["2026-06-12", 166.5],
    ],
  },
  EUNL: {
    ticker: "EUNL", name: "iShares Core MSCI World UCITS ETF (Acc)", short: "iShares Core MSCI World", isin: "IE00B4L5Y983", exchange: "XETRA · EUR",
    price: 99.9, change: 0.37, pct: 0.37, bid: 99.88, bidSize: 1150, ask: 99.92, askSize: 2030,
    open: 99.54, prevClose: 99.53, dayLow: 99.53, dayHigh: 100.1, low52: 83.2, high52: 100.26, volume: "418K", avgVolume: "506K",
    about: "Tracks the MSCI World Index — around 1,350 large and mid-cap companies across 23 developed markets. Emerging markets are not included. Dividends are reinvested (accumulating share class).",
    facts: { ter: 0.2, size: "€98.6B", replication: "Physical (optimised)", distribution: "Accumulating", domicile: "Ireland", holdings: "1,350+", inception: "Sep 2009" },
    site: { label: "ishares.com", url: "https://www.ishares.com" },
    anchors: [
      ["2021-06-11", 55.13], // 5 years +81.2%
      ["2023-06-12", 60.15], // 3 years +66.1%
      ["2025-06-12", 83.81], ["2025-06-20", 83.2], ["2026-06-08", 100.26], ["2026-06-11", 99.53], ["2026-06-12", 99.9],
    ],
  },
};

export const isFund = (t: string): t is FundTicker => t === "VWCE" || t === "EUNL";
export const docs = (f: Fund) => [
  { label: "Key Information Document (KIID)", meta: "PDF · EN", url: justetf(f.isin) },
  { label: "Factsheet", meta: "PDF · Monthly", url: justetf(f.isin) },
  { label: "Prospectus", meta: "PDF · EN", url: justetf(f.isin) },
  { label: "Fund website", meta: `${f.site.label} ↗`, url: f.site.url },
];

/* ---------------- VWCE position (Figma Position 2476:1671) ---------------- */

/** FIFO tax lots. Shares add up to 131.7 and cost to €19,494.23 (before commission). */
export const vwceLots: TaxLot[] = [
  { date: "2025-01-14", shares: 30.0, price: 138.4, cost: 4152.0 },
  { date: "2025-06-02", shares: 25.0, price: 142.1, cost: 3552.5 },
  { date: "2025-10-01", shares: 20.0, price: 147.6, cost: 2952.0 },
  { date: "2026-01-02", shares: 24.0, price: 151.84, cost: 3644.16 },
  { date: "2026-04-01", shares: 26.7, price: 157.1, cost: 4194.57 },
  { date: "2026-06-04", shares: 5.0, price: 166.5, cost: 832.5 },
  { date: "2026-06-05", shares: 1.0, price: 166.5, cost: 166.5 },
];

/** Every VWCE order, newest first. ORD-1053 had no commission (June: €3.00 on two orders). */
export const vwceTxns: Txn[] = [
  { date: "2026-06-05", order: "ORD-1053", shares: 1.0, price: 166.5, commission: 0 },
  { date: "2026-06-04", order: "ORD-1047", shares: 5.0, price: 166.5, commission: 3 },
  { date: "2026-04-01", order: "ORD-0987", shares: 26.7, price: 157.1, commission: 3 },
  { date: "2026-01-02", order: "ORD-0921", shares: 24.0, price: 151.84, commission: 3 },
  { date: "2025-10-01", order: "ORD-0874", shares: 20.0, price: 147.6, commission: 3 },
  { date: "2025-06-02", order: "ORD-0802", shares: 25.0, price: 142.1, commission: 3 },
  { date: "2025-01-14", order: "ORD-0731", shares: 30.0, price: 138.4, commission: 3 },
];
export const vwceCommission = vwceTxns.reduce((s, t) => s + t.commission, 0); // 18.00

/** "1 yr 4 mo", "8 mo", "8 days", counted to today (12 Jun 2026). */
export function held(iso: ISODate, today: ISODate = d.asOf.date) {
  const [y0, m0, d0] = iso.split("-").map(Number);
  const [y1, m1, d1] = today.split("-").map(Number);
  let months = (y1 - y0) * 12 + (m1 - m0) - (d1 < d0 ? 1 : 0);
  if (months < 1) { const days = Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y0, m0 - 1, d0)) / 864e5); return `${days} day${days === 1 ? "" : "s"}`; }
  const y = Math.floor(months / 12); months -= y * 12;
  return y ? `${y} yr ${months} mo` : `${months} mo`;
}

/* ---------------- Fundamentals, Holdings, Performance (VWCE) ---------------- */

export const vwce = {
  // Fund returns follow the price history: YTD from the 31 Dec 2025 close €151.84, 1Y from the 12 Jun 2025 close €141.50,
  // 1 week from the 5 Jun close €165.80, 1 month from the 12 May close €164.53; 3Y, 5Y and since inception (23 Jul 2019, €72.40) as in Figma.
  returns: [["Year to Date", 9.65], ["1 Year", 17.67], ["3 Years", 63.48], ["5 Years", 74.46], ["Since Inception", 129.97]] as [string, number][],
  cumulative: [["1 Day", 0.37], ["1 Week", 0.42], ["1 Month", 1.2], ["Year to Date", 9.65], ["1 Year", 17.67], ["3 Years", 63.48], ["5 Years", 74.46], ["Since Inception", 129.97]] as [string, number][],
  annualized: [["1 Year", 17.67], ["3 Years", 17.8], ["5 Years", 11.77], ["Since Inception", 12.86]] as [string, number][],
  /** Peer bars (VS PEERS), 0–100, as drawn in Figma. */
  cumulativePeers: [55, 70, 40, 65, 75, 70, 80, 100],
  style: { size: ["Large", "Multi"], box: "Core" },
  analyst: { stars: 4, rows: [["Overall Rating", "Strong"], ["Process", "Above Avg"], ["Category", "Above Avg"], ["Cost", "Low"]] as [string, string][] },
  esg: { overall: 7, parts: [["Environmental", 6], ["Social", 7], ["Governance", 7]] as [string, number][] },
  assets: [["Equity", 98.81], ["Other", 1.19]] as [string, number][],
  risk: [["Standard Deviation", "13.99"], ["Sharpe Ratio", "0.364"], ["Beta", "1.10"], ["R²", "0.993"]] as [string, string][],
  ratios: [["Price / Sales", "8.2"], ["Price / Book", "9.5"], ["Price / Earnings", "30.7"], ["Turnover", "3.4%"]] as [string, string][],
  ratings: [["Total Return", 5], ["Consistent Return", 5], ["Preservation", 4], ["Expense", 5]] as [string, number][],
  categoryYield: 1.36,
  top10: [
    ["NVDA", "NVIDIA Corporation", 4.82], ["AAPL", "Apple Inc.", 4.11], ["MSFT", "Microsoft Corporation", 3.94], ["AMZN", "Amazon.com Inc.", 2.44],
    ["GOOGL", "Alphabet Inc. Class A", 2.07], ["AVGO", "Broadcom Inc.", 1.94], ["TSM", "Taiwan Semiconductor", 1.72], ["META", "Meta Platforms Inc.", 1.3],
    ["TSLA", "Tesla Inc.", 1.16], ["JPM", "JPMorgan Chase & Co.", 1.08],
  ] as [string, string, number][],
  industry: [["Technology", 40.57], ["Financials", 13.88], ["Industrials", 10.41], ["Consumer Cyclicals", 9.14], ["Healthcare", 8.01], ["Consumer Non-Cyclicals", 5.55], ["Basic Materials", 3.8], ["Energy", 3.76], ["Utilities", 2.82], ["Real Estate", 1.75]] as [string, number][],
  /** Region, weight, and where its bubble sits on the dot map (0–1 of the map's width and height). */
  regions: [["United States", 59.48, 0.2, 0.3], ["Europe ex-UK", 11.75, 0.5, 0.25], ["Emerging Asia", 10.32, 0.75, 0.45], ["Japan", 5.77, 0.92, 0.32], ["United Kingdom", 3.2, 0.45, 0.2], ["Asia Pac ex-Japan", 2.98, 0.9, 0.78], ["North America ex-US", 2.93, 0.22, 0.12], ["Latin America", 0.9, 0.3, 0.68], ["Other", 2.67, 0.55, 0.6]] as [string, number, number, number][],
  countries: [["usa", "United States", 59.48], ["japan", "Japan", 5.77], ["uk", "United Kingdom", 3.2], ["china", "China", 3.06], ["canada", "Canada", 2.87]] as [string, string, number][],
  currencies: [["usa", "US Dollar", 61.77], ["european-union", "Euro", 7.27], ["japan", "Japanese Yen", 5.77], ["uk", "Pound Sterling", 3.24], ["canada", "Canadian Dollar", 2.99]] as [string, string, number][],
  holdingsAsOf: "31 May 2026",
  riskStats: [["Sharpe Ratio", "0.08", 60], ["Sortino Ratio", "0.08", 60], ["Treynor Ratio", "0.07", 45], ["Tracking Error", "0.20", 25], ["Information Ratio", "0.04", 55], ["Alpha", "0.01", 50], ["Beta", "0.97", 55], ["R²", "0.94", 90]] as [string, string, number][],
  statistics: [["Standard Deviation", "0.69", 45], ["Covariance", "0.63", 60], ["Variance", "0.48", 40], ["Correlation", "0.97", 95], ["Downside Deviation", "0.14", 30], ["Semi Deviation", "0.74", 50], ["Semi Variance", "0.55", 45], ["Value at Risk", "−1.03", 40]] as [string, string, number][],
  news: [
    { source: "Signal Research", title: "Short-term signal — Commodity Channel Index", body: "Read the full analysis on the Viola research desk.", date: "2026-06-12" },
    { source: "Signal Research", title: "Short-term bullish event — Price crosses moving average", body: "Read the full analysis on the Viola research desk.", date: "2026-06-12" },
    { source: "Signal Research", title: "Short-term bullish event — Momentum", body: "Read the full analysis on the Viola research desk.", date: "2026-06-12" },
    { source: "Signal Research", title: "Short-term bearish event — Williams %R", body: "Read the full analysis on the Viola research desk.", date: "2026-06-10" },
    { source: "Viola Fund Desk", title: "Net asset value published for 10 June 2026", body: "Daily NAV and fund flows for the latest dealing day.", date: "2026-06-10" },
    { source: "Signal Research", title: "Intermediate-term bullish event — Golden cross", body: "Read the full analysis on the Viola research desk.", date: "2026-06-09" },
    { source: "Viola Fund Desk", title: "Monthly factsheet — May 2026", body: "Sector, country and top-holding breakdowns as of 31 May.", date: "2026-06-09" },
    { source: "AlphaWire", title: "Index review adds 42 constituents at quarterly rebalance", body: "Constituent changes take effect after the close on 24 July.", date: "2026-06-07" },
    { source: "Signal Research", title: "Intermediate-term bearish event — Engulfing line", body: "Read the full analysis on the Viola research desk.", date: "2026-06-06" },
  ] as NewsItem[],
  newsTrends: [
    "Signal volume on VWCE is elevated — 6 technical events in the past 10 sessions, 4 of them bullish.",
    "Momentum and moving-average signals currently agree; both turned bullish within the same session on 12 June.",
    "Next scheduled event: quarterly index review on 24 July, with constituent changes published the following day.",
  ],
};

/* ---------------- Compare (Figma 2608:3129) ---------------- */

export const compare = {
  oneYear: { EUNL: 19.2, VWCE: 17.7 },
  rows: [
    ["Ongoing charge (TER)", "0.20%", "0.22%"], ["Fund size", "€98.6B", "€14.2B"], ["Companies held", "1,350+", "3,600+"],
    ["Markets covered", "Developed", "Developed and emerging"], ["Emerging markets", "0%", "11.2%"], ["United States", "71.9%", "59.5%"],
    ["Largest holding", "NVIDIA 5.6%", "NVIDIA 4.8%"], ["Return, 1 year", "+19.2%", "+17.7%"], ["Return, 3 years", "+66.1%", "+63.5%"],
    ["Return, 5 years", "+81.2%", "+74.5%"], ["Distribution", "Accumulating", "Accumulating"], ["Replication", "Physical (optimised)", "Physical (sampling)"],
  ] as [string, string, string][],
  months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"],
};

/** Cumulative 1-year return paths, ending exactly on +19.2% and +17.7% (the shape follows the Figma chart). */
export function compareSeries() {
  const shape = [0, 2.2, 3.6, 6.4, 9.6, 11.2, 13.4, 15.4, 11.2, 15.8, 21.6, 25.4, 28.4];
  const scale = (end: number) => shape.map((v) => +((v * end) / shape[shape.length - 1]).toFixed(2));
  return { EUNL: scale(compare.oneYear.EUNL), VWCE: scale(compare.oneYear.VWCE), labels: ["Jun", ...compare.months] };
}

/* ---------------- price history ---------------- */

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const toUTC = (iso: string) => { const [y, m, dd] = iso.split("-").map(Number); return Date.UTC(y, m - 1, dd); };
const isoOf = (t: number) => new Date(t).toISOString().slice(0, 10) as ISODate;

export type Day = { date: ISODate; close: number };
const cache = new Map<FundTicker, Day[]>();

/**
 * Daily closes (weekdays) from the first anchor to today: a seeded random walk bridged through every anchor,
 * kept inside the 52-week range for the last year. Ends on today's price.
 */
export function history(t: FundTicker): Day[] {
  const hit = cache.get(t); if (hit) return hit;
  const f = funds[t];
  const rand = rng(t === "VWCE" ? 1907 : 2009);
  const days: ISODate[] = [];
  for (let x = toUTC(f.anchors[0][0]); x <= toUTC(d.asOf.date); x += 864e5) { const wd = new Date(x).getUTCDay(); if (wd !== 0 && wd !== 6) days.push(isoOf(x)); }
  const idx = new Map(days.map((dd, i) => [dd, i]));
  const closes = new Array<number>(days.length).fill(0);
  for (let a = 0; a < f.anchors.length - 1; a++) {
    const [d0, v0] = f.anchors[a], [d1, v1] = f.anchors[a + 1];
    const i0 = idx.get(d0)!, i1 = idx.get(d1)!;
    const n = i1 - i0; const walk = [0];
    for (let k = 1; k <= n; k++) { const g = (rand() + rand() + rand() - 1.5) * 1.4; walk.push(walk[k - 1] + g * 0.006); }
    const lv0 = Math.log(v0), lv1 = Math.log(v1);
    for (let k = 0; k <= n; k++) closes[i0 + k] = Math.exp(lv0 + (lv1 - lv0) * (k / n) + walk[k] - walk[n] * (k / n));
  }
  const yearAgo = isoOf(toUTC(d.asOf.date) - 365 * 864e5);
  // inside the last year, mirror anything past the 52-week low or high back into the range (no flat stretches)
  const fit = (v: number) => { let x = v; for (let k = 0; k < 4; k++) { if (x < f.low52) x = f.low52 + (f.low52 - x); else if (x > f.high52) x = f.high52 - (x - f.high52); } return Math.min(f.high52, Math.max(f.low52, x)); };
  const out = days.map((dd, i) => ({ date: dd, close: +(dd >= yearAgo ? fit(closes[i]) : closes[i]).toFixed(2) }));
  for (const [dd, v] of f.anchors) out[idx.get(dd)!].close = v;
  cache.set(t, out);
  return out;
}

export type Candle = { label: string; date: ISODate; o: number; h: number; l: number; c: number };
export type CandleRange = "7d" | "mtd" | "ytd" | "1y" | "5y";

/** Candles for the Overview chart: daily for 7D and MTD, weekly for YTD and 1Y, monthly for 5Y. Today's candle is the real day. */
export function candles(t: FundTicker, range: CandleRange): Candle[] {
  const f = funds[t];
  const h = history(t);
  const today = d.asOf.date;
  const from = range === "7d" ? "2026-06-04" : range === "mtd" ? "2026-05-29" : range === "ytd" ? "2026-01-01" : range === "1y" ? isoOf(toUTC(today) - 365 * 864e5) : isoOf(toUTC(today) - 5 * 365 * 864e5);
  const per = range === "7d" || range === "mtd" ? "day" : range === "5y" ? "month" : "week";
  const yearAgo = isoOf(toUTC(today) - 365 * 864e5);
  const rand = rng(t.length * 97 + range.length);
  const key = (iso: ISODate) => per === "day" ? iso : per === "month" ? iso.slice(0, 7) : isoOf(toUTC(iso) - ((new Date(toUTC(iso)).getUTCDay() + 6) % 7) * 864e5);
  const groups: Day[][] = [];
  let prev = "";
  const start = h.findIndex((x) => x.date >= from);
  for (const x of h.slice(start)) { const k = key(x.date); if (k !== prev) { groups.push([]); prev = k; } groups[groups.length - 1].push(x); }
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const lbl = (iso: ISODate) => { const [y, m, dd] = iso.split("-").map(Number); return per === "month" ? `${MON[m - 1]} ${y}` : `${dd} ${MON[m - 1]} ${y}`; };
  let last = h[Math.max(0, start - 1)].close;
  return groups.map((g) => {
    const closes = g.map((x) => x.close);
    const o = last, c = closes[closes.length - 1];
    let hi = Math.max(o, ...closes) * (1 + rand() * 0.004), lo = Math.min(o, ...closes) * (1 - rand() * 0.004);
    if (g[0].date >= yearAgo || g[g.length - 1].date >= yearAgo) { hi = Math.min(hi, f.high52); lo = Math.max(lo, f.low52); }
    last = c;
    const isToday = g[g.length - 1].date === today;
    if (isToday && per === "day") return { label: lbl(today), date: today, o: f.open, h: f.dayHigh, l: f.dayLow, c: f.price };
    if (isToday) { hi = Math.max(hi, f.dayHigh); lo = Math.min(lo, f.dayLow); }
    return { label: lbl(g[0].date), date: g[g.length - 1].date, o: +o.toFixed(2), h: +hi.toFixed(2), l: +lo.toFixed(2), c: +c.toFixed(2) };
  });
}

export type PriceRange = "3m" | "9m" | "1y" | "3y" | "5y" | "10y" | "max";
/** Closes for the Performance tab's price chart, thinned to at most ~130 points. */
export function prices(t: FundTicker, range: PriceRange) {
  const h = history(t);
  const months = { "3m": 3, "9m": 9, "1y": 12, "3y": 36, "5y": 60, "10y": 120, max: 999 }[range];
  const [y, m, dd] = d.asOf.date.split("-").map(Number);
  const from = isoOf(Date.UTC(y, m - 1 - months, dd));
  const part = h.filter((x) => x.date >= from);
  const step = Math.max(1, Math.ceil(part.length / 130));
  const pts = part.filter((_, i) => i % step === 0 || i === part.length - 1);
  return pts;
}

/** Position value (shares held × close) and cost basis, every week from the first buy (Figma "Position value"). */
export function positionSeries(range: "6m" | "ytd" | "1y" | "all") {
  const h = history("VWCE");
  const from = range === "all" ? vwceLots[0].date : range === "ytd" ? "2026-01-01" : range === "1y" ? "2025-06-12" : "2025-12-12";
  const pts = h.filter((x, i) => x.date >= from && (i % 5 === 0 || vwceLots.some((l) => l.date === x.date) || x.date === d.asOf.date));
  return pts.map((x) => {
    const lots = vwceLots.filter((l) => l.date <= x.date);
    const shares = lots.reduce((s, l) => s + l.shares, 0);
    const cost = lots.reduce((s, l) => s + l.cost, 0);
    const value = x.date === d.asOf.date ? d.holdings[0].value : shares * x.close;
    return { date: x.date, value: +value.toFixed(2), cost: +cost.toFixed(2), buy: vwceLots.some((l) => l.date === x.date) };
  });
}
