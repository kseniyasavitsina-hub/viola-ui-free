/**
 * The Markets universe — Figma 🖥️ Markets (overview, movers, screener, search, watchlists, alerts, stock detail).
 * Prices in EUR at 12 Jun 2026, 10:14 WEST. Tickers that are in the dataset (holdings, Favorites, ETFs) take the
 * dataset's price and day change; the rest come from the Figma Markets frames. A "—" means Figma has no figure for it
 * (we don't invent one). Day change in € is derived: price − price / (1 + day%).
 */
import { dataset as d } from "./dataset";
import { funds } from "./funds";

export type Region = "US" | "Europe" | "Asia";
export type Sector = "Technology" | "Communication" | "Consumer" | "Financials" | "Health care" | "Energy";
export type Instrument = {
  ticker: string; name: string; exchange: string; region: Region; kind: "stock" | "etf"; sector?: Sector;
  price: number; dayPct: number; volume?: string; mktCap?: string; capEur?: number; pe?: number; yieldPct?: number;
  /** Funds open the fund page instead of the stock page. */
  fund?: boolean;
  /** Left off the Movers heatmap (the Figma map has 18 stocks; ADBE only appears in lists). */
  offMap?: boolean;
};

const q = (t: string) => d.markets.find((m) => m.ticker === t)!;
const h = (t: string) => d.holdings.find((x) => x.ticker === t)!;
const B = 1e9, T = 1e12;

export const universe: Instrument[] = [
  // ETFs (Xetra)
  { ticker: "VWCE", name: "FTSE All-World · Acc", exchange: "Xetra", region: "Europe", kind: "etf", price: h("VWCE").last, dayPct: h("VWCE").dayPct, volume: "241K", mktCap: "€14.2B", capEur: 14.2 * B, fund: true },
  { ticker: "CSPX", name: "S&P 500 UCITS · Acc", exchange: "Xetra", region: "Europe", kind: "etf", price: h("CSPX").last, dayPct: h("CSPX").dayPct, volume: "118K", mktCap: "€96.4B", capEur: 96.4 * B },
  { ticker: "EUNL", name: "Core MSCI World · Acc", exchange: "Xetra", region: "Europe", kind: "etf", price: funds.EUNL.price, dayPct: funds.EUNL.pct, fund: true },
  { ticker: "SMH", name: "VanEck Semiconductor UCITS ETF", exchange: "Xetra", region: "Europe", kind: "etf", price: 42.18, dayPct: 0.66 },
  // Europe
  { ticker: "ASML", name: "ASML Holding", exchange: "Euronext Amsterdam", region: "Europe", kind: "stock", sector: "Technology", price: h("ASML").last, dayPct: h("ASML").dayPct, volume: "486K", mktCap: "€330.1B", capEur: 330.1 * B, pe: 34.5, yieldPct: 0.76 },
  { ticker: "SAP", name: "SAP SE", exchange: "Xetra", region: "Europe", kind: "stock", sector: "Technology", price: 231.4, dayPct: -0.54, volume: "1.4M", mktCap: "€268.4B", capEur: 268.4 * B, pe: 41.7, yieldPct: 1.12 },
  { ticker: "SAN", name: "Sanofi", exchange: "Euronext Paris", region: "Europe", kind: "stock", sector: "Health care", price: 88.4, dayPct: 0.27, volume: "2.2M", mktCap: "€111.6B", capEur: 111.6 * B, pe: 13.1, yieldPct: 4.32 },
  // US
  { ticker: "MSFT", name: "Microsoft", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Technology", price: h("MSFT").last, dayPct: h("MSFT").dayPct, volume: "18.2M", mktCap: "€3.91T", capEur: 3.91 * T, pe: 36.1, yieldPct: 0.65 },
  { ticker: "NVDA", name: "NVIDIA Corp.", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Technology", price: q("NVDA").price, dayPct: q("NVDA").dayPct, volume: "42.1M", mktCap: "€4.42T", capEur: 4.42 * T },
  { ticker: "AAPL", name: "Apple Inc.", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Technology", price: q("AAPL").price, dayPct: q("AAPL").dayPct, volume: "39.5M", mktCap: "€4.71T", capEur: 4.71 * T },
  { ticker: "META", name: "Meta Platforms", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Communication", price: q("META").price, dayPct: q("META").dayPct, volume: "12.8M", mktCap: "€1.66T", capEur: 1.66 * T },
  { ticker: "GOOGL", name: "Alphabet Inc.", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Communication", price: q("GOOGL").price, dayPct: q("GOOGL").dayPct, volume: "21.4M", mktCap: "€4.35T", capEur: 4.35 * T },
  { ticker: "AVGO", name: "Broadcom Inc.", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Technology", price: 369.99, dayPct: -0.32, volume: "24.1M", mktCap: "€4.30T", capEur: 4.3 * T, pe: 58.4, yieldPct: 0.71 },
  { ticker: "TSLA", name: "Tesla Inc.", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Consumer", price: q("TSLA").price, dayPct: q("TSLA").dayPct, volume: "49.4M", mktCap: "€1.46T", capEur: 1.46 * T },
  { ticker: "AMZN", name: "Amazon.com Inc.", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Consumer", price: q("AMZN").price, dayPct: q("AMZN").dayPct },
  { ticker: "AMD", name: "Advanced Micro Devices", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Technology", price: q("AMD").price, dayPct: q("AMD").dayPct, volume: "58.2M" },
  { ticker: "NFLX", name: "Netflix Inc.", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Communication", price: q("NFLX").price, dayPct: q("NFLX").dayPct, volume: "3.4M" },
  { ticker: "ORCL", name: "Oracle", exchange: "NYSE", region: "US", kind: "stock", sector: "Technology", price: 214.66, dayPct: 2.76, volume: "11.9M" },
  { ticker: "ADBE", name: "Adobe", exchange: "NASDAQ", region: "US", kind: "stock", sector: "Technology", price: 412.36, dayPct: 1.12, volume: "18.2M", offMap: true },
  { ticker: "JPM", name: "JPMorgan Chase", exchange: "NYSE", region: "US", kind: "stock", sector: "Financials", price: 289.12, dayPct: 0.71, volume: "9.3M", mktCap: "€812.4B", capEur: 812.4 * B, pe: 14.9, yieldPct: 1.92 },
  { ticker: "LLY", name: "Eli Lilly", exchange: "NYSE", region: "US", kind: "stock", sector: "Health care", price: 935.2, dayPct: 0.52, volume: "3.1M" },
  { ticker: "XOM", name: "Exxon Mobil", exchange: "NYSE", region: "US", kind: "stock", sector: "Energy", price: 112.84, dayPct: 0.41, volume: "14.6M", mktCap: "€465.2B", capEur: 465.2 * B, pe: 14.2, yieldPct: 3.41 },
  { ticker: "JNJ", name: "Johnson & Johnson", exchange: "NYSE", region: "US", kind: "stock", sector: "Health care", price: 163.2, dayPct: -0.18, volume: "7.1M", mktCap: "€393.1B", capEur: 393.1 * B, pe: 17.8, yieldPct: 3.05 },
];

export const indices = [
  { name: "S&P 500", code: "SPX", value: 6284.1, dayPct: 0.42 },
  { name: "Nasdaq 100", code: "NDX", value: 22910.55, dayPct: 0.61 },
  { name: "Euro Stoxx 50", code: "SX5E", value: 5470.2, dayPct: -0.18 },
  { name: "FTSE 100", code: "UKX", value: 8412.75, dayPct: 0.09 },
];

export const inst = (t: string) => universe.find((x) => x.ticker === t);
/** Day change in €: the dataset's own figure for holdings and funds, otherwise derived from the %. */
export const dayEur = (i: { ticker?: string; price: number; dayPct: number }) => {
  const held = i.ticker && d.holdings.find((x) => x.ticker === i.ticker);
  if (held) return held.dayAbs;
  if (i.ticker === "EUNL") return funds.EUNL.change;
  return +(i.price - i.price / (1 + i.dayPct / 100)).toFixed(2);
};
export const heldShares = (t: string) => d.holdings.find((x) => x.ticker === t)?.shares;
export const href = (t: string) => (inst(t)?.fund ? `/fund/${t}` : `/markets/${t}`);

/** AI News Trends on Markets (Figma), from technical events on the 12 instruments you hold or watch, 5–12 Jun 2026. */
export const newsTrends = [
  "Signal volume is up this week: 6 of 8 tracked instruments triggered a short-term technical event, led by your ETF core (VWCE, CSPX).",
  "Sentiment skews bullish on your held positions (4 bullish vs. 1 bearish signal) — GOOGL is the lone bearish read, an engulfing pattern flagged 10 Jun.",
  "Watch next week: MSFT earnings could shift signal volume toward Big Tech — no technical events on MSFT yet this cycle.",
];

/** ASML detail (Figma Stock detail | ASML). Position figures come from the dataset holding. */
export const asml = {
  fullName: "ASML Holding NV", status: "Market open · closes 17:30 CEST", line: "ASML · Euronext Amsterdam · EUR · Semiconductor equipment", crumb: "Europe stocks",
  bid: "840.32 × 310", ask: "840.46 × 285", prevClose: 843.34,
  high52: 1021.8, low52: 680.1,
  stats: [["Market cap", "€330.1B"], ["P/E (TTM)", "34.5"], ["EPS (TTM)", "€24.36"], ["Dividend yield", "0.76%"], ["52-week range", "€680.10 – €1,021.80"], ["Avg volume (30D)", "612K"], ["Beta (5Y)", "1.21"], ["Day range", "€836.20 – €848.90"]] as [string, string][],
  about: "ASML makes the lithography systems chipmakers use to print circuits on silicon wafers, including the extreme ultraviolet (EUV) machines needed for the most advanced chips. It also sells metrology and inspection tools and services its installed base.",
  facts: [["Sector", "Technology"], ["Industry", "Semiconductor equipment"], ["Country", "Netherlands"], ["Employees", "About 44,000"]] as [string, string][],
  ai: "ASML reported Q1 2026 revenue of €7.91bn, up 2.2% on a year earlier, and kept its full-year outlook. The share price is 17.8% below its 52-week high of €1,021.80. Your 6.2 shares are 5.7% below your average cost of €890.81.",
  aiSources: "Sources: ASML Q1 2026 results release, 15 Apr 2026 · Viola market data, 12 Jun 2026 · your holdings. Check the figures before you act.",
  events: [["Q2 2026 results", "15 Jul 2026 · before market open"], ["Interim dividend ex-date", "29 Jul 2026 · €1.60 per share"]] as [string, string][],
  quarters: [
    { q: "Q1 2026", reported: "15 Apr 2026", revenue: 7.91, margin: 52.8, net: 2.31, eps: 5.88 },
    { q: "Q4 2025", reported: "28 Jan 2026", revenue: 9.72, margin: 52.4, net: 2.84, eps: 7.23 },
    { q: "Q3 2025", reported: "15 Oct 2025", revenue: 7.52, margin: 51.6, net: 2.13, eps: 5.42 },
    { q: "Q2 2025", reported: "16 Jul 2025", revenue: 7.69, margin: 53.7, net: 2.29, eps: 5.83 },
    { q: "Q1 2025", reported: "16 Apr 2025", revenue: 7.74, margin: 54.0, net: 2.36, eps: 6.0 },
  ],
  ratios: [["Gross margin", "52.8%"], ["Operating margin", "34.1%"], ["Net margin", "29.1%"], ["Return on equity", "48.3%"], ["Revenue growth (YoY, Q1)", "+2.2%"], ["Free cash flow", "€8.9bn"], ["Debt to equity", "0.27"], ["Current ratio", "1.48"]] as [string, string][],
  /** Monthly closes Jul 2025 → Jun 2026 (shape of the Figma 1Y chart; low Aug, high Jan). */
  path: [712, 680.1, 735, 790, 868, 930, 1021.8, 960, 880, 845, 852, 840.39],
};

/** NVDA analysts (Figma Stock detail | NVDA — Analysts, not held). Firm names are fictional. */
export const nvda = {
  fullName: "NVIDIA Corp.", status: "Market closed · opens 14:30 WEST", line: "NVDA · NASDAQ · priced in EUR · Semiconductors", crumb: "US stocks",
  bid: "181.22 × 1,200", ask: "181.26 × 900", prevClose: 177.6, // 181.24 − 3.64 (Figma had 177.52, which doesn't match +2.05%)
  ratings: { buy: 44, hold: 6, sell: 2, total: 52, before: "Three months ago: 41 Buy, 8 Hold, 3 Sell." },
  target: { analysts: 48, low: 135, median: 215, high: 275 },
  changes: [
    { date: "9 Jun 2026", firm: "Harbor Street Research", action: "Raised target", rating: "Buy", target: "€230.00 → €250.00" },
    { date: "6 Jun 2026", firm: "Kestrel Capital", action: "Upgraded", rating: "Hold → Buy", target: "€190.00 → €215.00" },
    { date: "3 Jun 2026", firm: "Alder & Finch", action: "Reiterated", rating: "Hold", target: "€175.00" },
    { date: "28 May 2026", firm: "Meridian Equity", action: "Lowered target", rating: "Sell", target: "€150.00 → €135.00" },
  ],
  ai: "44 of the 52 analysts covering NVIDIA rate it Buy. The median 12-month target of €215.00 is 18.6% above today's price, and targets range from €135.00 to €275.00.",
  aiSources: "Sources: Viola analyst consensus data, 12 Jun 2026. This summarises third-party opinions. It is not a recommendation.",
  events: [["Q2 FY2027 results", "26 Aug 2026 · after market close"], ["Dividend ex-date", "10 Sep 2026 · €0.01 per share"]] as [string, string][],
};

/** Saved screens on the Screener (Figma). */
export const savedScreens = [
  { id: "acc", name: "Accumulating world ETFs", hint: "TER under 0.25%" },
  { id: "div", name: "Large-cap dividend payers", hint: "over €100B, yield 0.5%+" },
  { id: "pe", name: "Low P/E Europe", hint: "P/E under 12" },
  { id: "mom", name: "6-month momentum", hint: "up 15% or more" },
];


/** Times for an intraday path: today's XETRA session so far, 08:00 → 10:14 WEST (the quote time). */
export const intradayTimes = (n: number) => Array.from({ length: n }, (_, k) => { const m = 8 * 60 + Math.round((k * 134) / Math.max(1, n - 1)); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; });

const HIST_MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
/** Weekly closes for 1W / 1M / 1Y charts: straight lines between known monthly closes (no invented noise).
 *  Only ASML has a 12-month path in the dataset; other stocks return [] and show today only. */
export function weeklyHistory(ticker: string) {
  if (ticker !== "ASML") return [] as { label: string; v: number }[];
  const out: { label: string; v: number }[] = [];
  asml.path.forEach((v, m) => {
    const next = asml.path[m + 1];
    const steps = next === undefined ? 1 : 4;
    for (let k = 0; k < steps; k++) out.push({ label: `${HIST_MONTHS[m]}${k ? ` w${k + 1}` : ""}`, v: next === undefined ? v : +(v + ((next - v) * k) / 4).toFixed(2) });
  });
  return out;
}
