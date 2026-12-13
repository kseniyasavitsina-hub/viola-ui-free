/**
 * The Viola dataset — one account that every screen, in Figma and in code, agrees with.
 *
 * Today is 12 Jun 2026; prices are XETRA, 10:14 WEST; every amount is in EUR (US stocks and crypto too).
 * It is a cash account: no margin, no leverage. Percentages are rounded one by one and never forced to 100%.
 *
 * Replace this file with your own API to turn the starter app into your product. Keep the shapes;
 * `npm run reconcile` checks that the figures still add up.
 */

export type ISODate = `${number}-${number}-${number}`;

export type Holding = {
  ticker: string;
  name: string;
  kind: "ETF · Acc" | "Stock";
  isin?: string;
  shares: number;
  last: number;
  /** Day change in EUR per share and in %. */
  dayAbs: number;
  dayPct: number;
  dayPnl: number;
  value: number;
  weight: number;
  cost: number;
  avgCost?: number;
  unrealised: number;
  unrealisedPct?: number;
  /** Pays dividends (ASML, MSFT) or accumulates (VWCE, CSPX). */
  income: "accumulating" | "distributing";
};

export type LedgerEntry = { date: ISODate; label: string; ref?: string; amount: number; status: "settled" | "pending"; note?: string };
export type Order = { id: string; side: "buy" | "sell"; ticker: string; shares: number; type: "market" | "limit"; limit?: number; placed: string; status: "filled" | "working" | "cancelled" | "expired"; total?: number; commission: number; /** Placed, Lisbon time (WEST). */ at?: string };
export type PlanExecution = { date: ISODate; status: "filled" | "failed"; note?: string; amount: number; shares?: number; price?: number; fee: number };
export type Quote = { ticker: string; name: string; price: number; dayPct: number; kind: "stock" | "crypto" | "etf" };

const funded = {
  account: {
    customer: { name: "Ana Martins", email: "ana@viola.app", initials: "AM", /** Demo address, as on the Figma Activity Statement. */ address: "Rua de Exemplo 42, 4450 Matosinhos" },
    id: "V-2841-07",
    type: "Cash account",
    currency: "EUR",
    country: "Portugal",
    tax: ["Anexo J", "W-8BEN"],
    banks: [
      { name: "Northwind Bank", iban: "PT50 •••• 4821", main: true },
      { name: "Northwind Savings", iban: "•••• 7306", main: false },
    ],
    commission: 3.0,
  },
  asOf: { date: "2026-06-12" as ISODate, label: "12 Jun 2026", prices: "XETRA, 10:14 WEST" },

  portfolio: {
    total: 48203.11,
    invested: 44330.95,
    cash: { total: 3872.16, eur: 3610.44, usd: 285.1, usdInEur: 261.72, usdEurRate: 0.918, fxFee: 0 },
    day: { pnl: 80.86, pct: 0.17, previousClose: 48122.25 },
    cost: 39919.93,
    unrealised: 4411.02,
    unrealisedPct: 11.0,
    assetClass: [
      { label: "ETFs", detail: "VWCE · CSPX", value: 34338.35, share: 71.2 },
      { label: "Stocks", detail: "ASML · MSFT", value: 9992.6, share: 20.7 },
      { label: "Cash", detail: "Available to trade", value: 3872.16, share: 8.0 },
    ],
    currency: [
      { label: "EUR", share: 89.5 },
      { label: "USD", share: 10.5 },
    ],
  },

  holdings: [
    { ticker: "VWCE", name: "FTSE All-World · Acc", kind: "ETF · Acc", shares: 131.7, last: 166.5, dayAbs: 0.61, dayPct: 0.37, dayPnl: 80.34, value: 21928.05, weight: 45.5, cost: 19494.23, avgCost: 148.02, unrealised: 2433.82, unrealisedPct: 12.5, income: "accumulating" },
    { ticker: "CSPX", name: "S&P 500 UCITS · Acc", kind: "ETF · Acc", shares: 21.4, last: 579.92, dayAbs: 0.58, dayPct: 0.1, dayPnl: 12.42, value: 12410.3, weight: 25.7, cost: 10563.15, unrealised: 1847.15, income: "accumulating" },
    { ticker: "ASML", name: "ASML Holding", kind: "Stock", shares: 6.2, last: 840.39, dayAbs: -2.95, dayPct: -0.35, dayPnl: -18.2, value: 5210.44, weight: 10.8, cost: 5523.04, unrealised: -312.6, income: "distributing" },
    { ticker: "MSFT", name: "Microsoft", kind: "Stock", shares: 9.1, last: 525.51, dayAbs: 0.68, dayPct: 0.13, dayPnl: 6.3, value: 4782.16, weight: 9.9, cost: 4339.51, unrealised: 442.65, income: "distributing" },
  ] satisfies Holding[] as Holding[],

  quote: { ticker: "VWCE", change: 0.61, pct: 0.37, bid: 166.48, bidSize: 980, ask: 166.52, askSize: 1240 },

  performance: {
    oneYear: 18.51,
    vsBenchmarkPp: 2.1,
    benchmark: "S&P 500",
    benchmarkOneYear: 16.41,
    ytd: { pct: 12.5, eur: 2433.82, benchmark: 10.4 },
    bestMonth: { label: "April", pct: 3.2 },
    maxDrawdown: -4.1,
    /** Jul 2025 → Jun 2026 (June to date). */
    monthly: [1.2, -0.6, 1.5, 0.9, 1.8, 0.4, 1.8, 2.4, -1.1, 3.2, 2.9, 2.8],
    /** S&P 500, Jan → Jun 2026 (June to date). */
    benchmarkMonthly2026: [1.5, 2.1, -1.2, 2.7, 2.6, 2.3],
    tooltip: { label: "12 Jun 2026", portfolio: 48200, benchmark: 45100 },
    weekly: { range: "5–11 Jun 2026", eur: 562.4, pct: 1.18, written: "12 Jun 09:45 WEST" },
    /** Account opened 12 Jun 2025, so the All range is the same as 1Y. */
    openedOn: "2025-06-12" as ISODate,
    /** 7D = 4 Jun close → 12 Jun: weekly +€562.40 (4 Jun close €47,559.85 → 11 Jun €48,122.25) plus today's +€80.86. */
    sevenDay: { from: "2026-06-04" as ISODate, startValue: 47559.85, pct: 1.35, benchmark: 0.9 },
    /** MTD = June to date (the June figures in monthly / benchmarkMonthly2026). */
    mtd: { from: "2026-05-29" as ISODate, pct: 2.8, benchmark: 2.3 },
    /**
     * Risk, YTD from daily returns (Figma 🖥️ Dashboards › Performance and risk, 2597:1884; adopted 12 Dec 2026).
     * The drawdown is the −4.1% above: high 12 Mar, low 27 Mar, back at the high 22 Apr (18 trading days).
     * Contribution by holding adds up to the YTD return, +€2,433.82.
     */
    risk: {
      volatility: 11.2, sharpe: 1.4, beta: 0.96,
      bestDay: { pct: 1.9, date: "2026-04-14" as ISODate }, worstDay: { pct: -2.3, date: "2026-03-19" as ISODate },
      daysUp: { pct: 58, of: 115 },
      drawdown: { peak: "2026-03-12" as ISODate, trough: "2026-03-27" as ISODate, recovered: "2026-04-22" as ISODate, tradingDays: 18 },
      contribution: [["VWCE", 1340.12], ["CSPX", 812.44], ["MSFT", 298.06], ["ASML", -16.8]] as [string, number][],
    },
  },

  ledger: {
    month: "June 2026",
    opening: 4124.16,
    closing: 3872.16,
    deployed: 1252.0,
    net: -252.0,
    entries: [
      { date: "2026-06-03", label: "Deposit", amount: 900.0, status: "settled" },
      { date: "2026-06-04", label: "Buy VWCE ×5", ref: "ORD-1047", amount: -835.5, status: "settled" },
      { date: "2026-06-05", label: "Buy VWCE ×1", ref: "ORD-1053", amount: -166.5, status: "settled" },
      { date: "2026-06-09", label: "Deposit", amount: 100.0, status: "settled" },
      { date: "2026-06-11", label: "Withdrawal", ref: "8931", amount: -250.0, status: "pending", note: "Expected Mon 15 Jun" },
    ] satisfies LedgerEntry[] as LedgerEntry[],
  },

  orders: [
    { id: "ORD-1047", side: "buy", ticker: "VWCE", shares: 5, type: "market", placed: "4 Jun 2026", at: "11:02", status: "filled", total: 835.5, commission: 3 },
    /** ASML limit buy that wasn't reached: expired at the XETRA close, nothing charged (Figma Orders + Activity log). */
    { id: "ORD-1049", side: "buy", ticker: "ASML", shares: 1, type: "limit", limit: 812.0, placed: "4 Jun 2026", at: "17:30", status: "expired", commission: 0 },
    { id: "ORD-1053", side: "buy", ticker: "VWCE", shares: 1, type: "market", placed: "5 Jun 2026", at: "10:18", status: "filled", total: 166.5, commission: 0 },
    { id: "ORD-1063", side: "buy", ticker: "VWCE", shares: 5, type: "limit", limit: 166.5, placed: "12 Jun 2026", at: "10:14", status: "working", commission: 3 },
  ] satisfies Order[] as Order[],

  /** The order ticket example: 5 × €166.50. */
  ticket: { ticker: "VWCE", shares: 5, price: 166.5, estimated: 832.5, commission: 3.0, availableToTrade: 3872.16 },

  /** The AI proposal (shown in the AI approval modal). Nothing runs until the customer approves. */
  aiProposal: {
    side: "sell", ticker: "VWCE", shares: 5, limit: 166.5, gross: 832.5, commission: 3.0, toCash: 829.5,
    cashAfter: 4701.66, weightBefore: 45.5, weightAfter: 43.8, sharesAfter: 126.7, realised: 92.4, costOfSold: 740.1,
    reason: "VWCE is 45.5% of your portfolio. Your rule says rebalance when a holding is more than 5 points above its 40% target.",
  },

  plans: [
    { ticker: "VWCE", amount: 1000.0, every: "month", next: "1 Jul 2026", status: "active" },
    { ticker: "CSPX", amount: 250.0, every: "month", status: "paused", since: "4 May 2026" },
  ],

  /**
   * Recurring plans in full (Figma 🖥️ Portfolio › Recurring screens). Each execution buys at the XETRA open for the
   * plan amount, fee included: shares = (amount − fee) ÷ price, in fractions down to 0.0001.
   * Plan executions cost €1.00, orders €3.00.
   */
  planRules: { minimum: 25.0, feePerExecution: 1.0, fractional: 0.0001, opensAt: "09:00 CEST" },
  planDetails: [
    { ticker: "VWCE", fund: "Vanguard FTSE All-World UCITS ETF (Acc)", short: "Vanguard FTSE All-World", amount: 1000.0, frequency: "monthly", day: 1,
      status: "active", started: null, next: "2026-07-01" as ISODate, funding: "cash", invested: 0.0, shares: 0, commission: 0, executions: [] as PlanExecution[] },
    { ticker: "CSPX", fund: "iShares Core S&P 500 UCITS ETF (Acc)", short: "iShares Core S&P 500", amount: 250.0, frequency: "monthly", day: 1,
      status: "paused", started: "2026-01-02" as ISODate, next: null, funding: "cash", invested: 1000.0, shares: 1.7893, commission: 4.0,
      paused: { since: "2026-05-04" as ISODate, reason: "after a failed execution" },
      executions: [
        { date: "2026-05-04" as ISODate, status: "failed", note: "Not enough cash", amount: 0, fee: 0 },
        { date: "2026-04-01" as ISODate, status: "filled", amount: 250.0, shares: 0.4397, price: 566.3, fee: 1.0 },
        { date: "2026-03-02" as ISODate, status: "filled", amount: 250.0, shares: 0.4536, price: 548.9, fee: 1.0 },
        { date: "2026-02-02" as ISODate, status: "filled", amount: 250.0, shares: 0.4443, price: 560.4, fee: 1.0 },
        { date: "2026-01-02" as ISODate, status: "filled", amount: 250.0, shares: 0.4517, price: 551.2, fee: 1.0 },
      ] as PlanExecution[] },
  ],
  /** ETFs offered for plans (XETRA and Euronext). EIMI is new (Figma New plan screen), not held. */
  planInstruments: [
    { ticker: "VWCE", fund: "Vanguard FTSE All-World UCITS ETF (Acc)", price: 166.5, ter: 0.22, held: 131.7 },
    { ticker: "CSPX", fund: "iShares Core S&P 500 UCITS ETF (Acc)", price: 579.92, ter: 0.07, held: 21.4 },
    { ticker: "EIMI", fund: "iShares Core MSCI EM IMI UCITS ETF (Acc)", price: 38.74, ter: 0.18, held: 0 },
  ],

  /**
   * Dividends (Figma Income). ASML pays €1.60 a share quarterly (Euronext, 15% Dutch withholding); MSFT pays USD 0.91
   * a share quarterly (NASDAQ), converted at 1 USD = €0.9180 → €7.60 for 9.1 shares, 30% US withholding until the
   * W-8BEN form is signed (then 15%). 4 × €9.92 + 4 × €7.60 = €70.08 projected.
   */
  dividends: {
    upcoming: [
      { ticker: "ASML", name: "ASML Holding · Euronext", exDate: "2026-07-29" as ISODate, payDate: "2026-08-05" as ISODate, perShare: 1.6, currency: "EUR", gross: 9.92, shares: 6.2 },
      { ticker: "MSFT", name: "Microsoft · NASDAQ", exDate: "2026-08-20" as ISODate, payDate: "2026-09-10" as ISODate, perShare: 0.91, currency: "USD", grossUsd: 8.28, gross: 7.6, shares: 9.1 },
      { ticker: "ASML", name: "ASML Holding · Euronext", exDate: "2026-10-28" as ISODate, payDate: "2026-11-04" as ISODate, perShare: 1.6, currency: "EUR", gross: 9.92, shares: 6.2 },
      { ticker: "MSFT", name: "Microsoft · NASDAQ", exDate: "2026-11-19" as ISODate, payDate: "2026-12-10" as ISODate, perShare: 0.91, currency: "USD", grossUsd: 8.28, gross: 7.6, shares: 9.1 },
    ],
    /** Projected gross per month, Jul 2026 → Jun 2027 (ASML Aug/Nov/Feb/May, MSFT Sep/Dec/Mar/Jun). */
    projectedMonthly: [0, 9.92, 7.6, 0, 9.92, 7.6, 0, 9.92, 7.6, 0, 9.92, 7.6],
    byHolding: [
      { ticker: "ASML", perYear: 39.68, share: 56.6, yieldPct: 0.76 },
      { ticker: "MSFT", perYear: 30.4, share: 43.4, yieldPct: 0.64 },
    ],
    withholding: [
      { country: "Netherlands", ticker: "ASML", rate: 15 },
      { country: "United States", ticker: "MSFT", rate: 30, withForm: 15 },
    ],
    w8benSigned: false,
  },

  /**
   * Insights and the weekly report: ASML 5 Jun open €846.97 → 11 Jun close €843.34 (−0.43%). The loss, −€22.50 on
   * 6.2 shares, comes from the unrounded prices (a €3.629 fall); from the rounded prices it's €22.51.
   */
  weekMoves: { asml: { from: 846.97, to: 843.34, pct: -0.43, eur: -22.5 }, marketGain: 462.4, deposits: 100.0 },

  /**
   * The week 5–11 Jun 2026 (weekly report, Ask Viola "Weekly performance vs S&P 500"). Start is the 4 Jun close,
   * end the 11 Jun close: 47,559.85 + 100.00 deposit + 462.40 market = 48,122.25. Contributions add up to 462.40.
   */
  week: {
    range: "5 – 11 Jun 2026", start: 47559.85, end: 48122.25, deposits: 100.0, market: 462.4, marketPct: 0.97, cspxPct: 1.4,
    holdings: [
      { ticker: "VWCE", weight: 45.5, pct: 1.24, eur: 268.9 },
      { ticker: "CSPX", weight: 25.7, pct: 1.4, eur: 171.3 },
      { ticker: "MSFT", weight: 9.9, pct: 0.94, eur: 44.7 },
      { ticker: "ASML", weight: 10.8, pct: -0.43, eur: -22.5 },
    ],
    /** Weight at the 4 Jun close → 11 Jun close. */
    allocation: [["VWCE", 45.0, 45.5], ["CSPX", 25.6, 25.7], ["ASML", 11.0, 10.8], ["MSFT", 9.9, 9.9], ["Cash", 8.5, 8.0]] as [string, number, number][],
    past: [
      { range: "29 May – 4 Jun 2026", sent: "Sent 5 Jun" },
      { range: "22 – 28 May 2026", sent: "Sent 29 May" },
      { range: "15 – 21 May 2026", sent: "Sent 22 May" },
      { range: "8 – 14 May 2026", sent: "Sent 15 May · first report" },
    ],
  },

  /** Settings › Activity log, newest first, Lisbon time. ORD-1062 (the AI sell) is added when it's approved. */
  activity: [
    { at: "12 Jun 2026, 10:14", kind: "Order placed", detail: "ORD-1063 · VWCE buy ×5, limit €166.50" },
    { at: "11 Jun 2026, 09:32", kind: "Withdrawal requested", detail: "€250.00 to Northwind ••••4821" },
    { at: "9 Jun 2026, 14:05", kind: "Deposit cleared", detail: "€100.00 from Northwind ••••4821" },
    { at: "5 Jun 2026, 10:18", kind: "Order filled", detail: "ORD-1053 · VWCE buy ×1 at €166.50" },
    { at: "4 Jun 2026, 17:30", kind: "Order expired", detail: "ORD-1049 · ASML limit €812.00 not reached" },
    { at: "4 Jun 2026, 11:02", kind: "Order filled", detail: "ORD-1047 · VWCE buy ×5 at €166.50, €3.00 commission" },
    { at: "3 Jun 2026, 09:47", kind: "Deposit cleared", detail: "€900.00 from Northwind ••••4821" },
    { at: "2 Jun 2026, 22:41", kind: "Sign-in blocked", detail: "Unrecognised device, São Paulo, Brazil" },
  ],
  /** The AI sell once approved in Ask Viola (Figma Copilot › Order placed in thread). */
  aiOrder: { id: "ORD-1062", at: "12 Jun 2026, 10:14 WEST" },

  income: { received2026: 0.0, projected12m: 70.08, from: ["ASML", "MSFT"], beforeTax: true, yieldPct: 0.15 },
  /** Price alerts (agent pack data/portfolio.md). Alerts are information only: they never place a trade. */
  alerts: [
    { ticker: "NVDA", condition: "above", target: 190.0, status: "active", created: "2026-06-12" as ISODate },
    { ticker: "ASML", condition: "below", target: 820.0, status: "active", created: "2026-06-05" as ISODate },
    { ticker: "MSFT", condition: "moves", target: 3.0, status: "active", created: "2026-05-20" as ISODate },
    { ticker: "VWCE", condition: "above", target: 165.0, status: "triggered", created: "2026-06-09" as ISODate, note: "Reached €165.04 on 10 Jun 2026, 10:42 WEST" },
    { ticker: "TSLA", condition: "below", target: 300.0, status: "triggered", created: "2026-05-22" as ISODate, note: "Reached €299.62 on 11 Jun 2026, 15:31 WEST" },
    { ticker: "CSPX", condition: "above", target: 600.0, status: "paused", created: "2026-05-14" as ISODate },
  ] as { ticker: string; condition: "above" | "below" | "moves"; target: number; status: "active" | "triggered" | "paused"; created: ISODate; note?: string }[],

  transfers: {
    withdrawExample: { amount: 500.0, fee: 0.0, note: "2nd of 2 free withdrawals in June", cashAfter: 3372.16 },
    depositExample: { amount: 500.0, cashAfter: 4372.16 },
  },

  markets: [
    { ticker: "AAPL", name: "Apple Inc.", price: 317.94, dayPct: 0.98, kind: "stock" },
    { ticker: "AMZN", name: "Amazon.com Inc.", price: 248.44, dayPct: 0.38, kind: "stock" },
    { ticker: "GOOGL", name: "Alphabet Inc.", price: 358.0, dayPct: -0.42, kind: "stock" },
    { ticker: "NVDA", name: "NVIDIA Corp.", price: 181.24, dayPct: 2.05, kind: "stock" },
    { ticker: "META", name: "Meta Platforms", price: 660.33, dayPct: -0.11, kind: "stock" },
    { ticker: "MSFT", name: "Microsoft Corp.", price: 525.51, dayPct: 0.13, kind: "stock" },
    { ticker: "TSLA", name: "Tesla Inc.", price: 298.4, dayPct: 1.12, kind: "stock" },
    { ticker: "AMD", name: "Advanced Micro Devices", price: 142.66, dayPct: -0.58, kind: "stock" },
    { ticker: "NFLX", name: "Netflix Inc.", price: 1084.2, dayPct: 0.21, kind: "stock" },
    { ticker: "BTC", name: "Bitcoin", price: 112480.5, dayPct: 0.17, kind: "crypto" },
    { ticker: "ETH", name: "Ethereum", price: 3941.2, dayPct: 0.24, kind: "crypto" },
    { ticker: "SOL", name: "Solana", price: 146.85, dayPct: 0.43, kind: "crypto" },
    { ticker: "XRP", name: "XRP", price: 2.14, dayPct: 0.62, kind: "crypto" },
    { ticker: "ADA", name: "Cardano", price: 0.61, dayPct: -0.33, kind: "crypto" },
    { ticker: "DOGE", name: "Dogecoin", price: 0.19, dayPct: 1.05, kind: "crypto" },
  ] satisfies Quote[] as Quote[],

  /** Transfers in and out (Transfers › History), newest first. The May deposits are before this statement's period. */
  transferLog: [
    { ref: "8931", kind: "withdrawal", amount: -250, date: "11 Jun 2026", iso: "2026-06-11", time: "09:32", status: "pending", method: "Bank Transfer · SEPA", bank: "Northwind Bank · PT50 •••• 4821" },
    { ref: "8907", kind: "deposit", amount: 100, date: "9 Jun 2026", iso: "2026-06-09", time: "14:05", status: "settled", method: "Bank Transfer · SEPA", bank: "Northwind Bank · PT50 •••• 4821" },
    { ref: "8842", kind: "deposit", amount: 900, date: "3 Jun 2026", iso: "2026-06-03", time: "09:47", status: "settled", method: "Bank Transfer · SEPA", bank: "Northwind Bank · PT50 •••• 4821" },
    { kind: "deposit", amount: 500, date: "29 May 2026", iso: "2026-05-29", time: "11:20", status: "settled", method: "Bank Transfer · SEPA", bank: "Northwind Bank · PT50 •••• 4821" },
    { kind: "deposit", amount: 1500, date: "6 May 2026", iso: "2026-05-06", time: "08:55", status: "settled", method: "Bank Transfer · SEPA", bank: "Northwind Bank · PT50 •••• 4821" },
  ] as TransferRecord[],

  /** Empty states never show the funded account's figures. */
  empty: {
    newCustomer: { total: 0, change: 0, cost: 0 },
    cashOnly: { deposited: 1000.0, date: "3 Jun 2026", holdings: 0 },
  },
} as const;

export type Dataset = typeof funded;
export type TransferRecord = { ref?: string; kind: "deposit" | "withdrawal"; amount: number; date: string; iso: string; time: string; status: "pending" | "settled"; method: string; bank: string };

/* ---------- account variants (Figma 🖥️ States › Empty portfolio) ----------
 * The same account in three states. The app starts on "funded"; the demo-state menu switches it, and every screen
 * reads the same `dataset` object, which is updated in place (so references taken at import stay valid).
 * New customer: identity verified, nothing deposited, €0.00 everywhere. Cash only: €1,000.00 deposited on 3 Jun 2026,
 * not invested yet. Neither ever shows the funded account's figures.
 */
export type Variant = "funded" | "new" | "cash";
const zeroPerf = {
  oneYear: 0, vsBenchmarkPp: 0, benchmark: "S&P 500", benchmarkOneYear: 0, ytd: { pct: 0, eur: 0, benchmark: 0 }, bestMonth: { label: "—", pct: 0 }, maxDrawdown: 0,
  monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], benchmarkMonthly2026: [0, 0, 0, 0, 0, 0], tooltip: { label: "12 Jun 2026", portfolio: 0, benchmark: 0 },
  weekly: { range: "5–11 Jun 2026", eur: 0, pct: 0, written: "12 Jun 09:45 WEST" }, openedOn: "2026-06-12", sevenDay: { from: "2026-06-04", startValue: 0, pct: 0, benchmark: 0 }, mtd: { from: "2026-05-29", pct: 0, benchmark: 0 },
  risk: { volatility: 0, sharpe: 0, beta: 0, bestDay: { pct: 0, date: "2026-06-12" }, worstDay: { pct: 0, date: "2026-06-12" }, daysUp: { pct: 0, of: 0 }, drawdown: { peak: "2026-06-12", trough: "2026-06-12", recovered: "2026-06-12", tradingDays: 0 }, contribution: [] },
};
const emptyCommon = {
  holdings: [], orders: [], plans: [], planDetails: [], alerts: [],
  planInstruments: funded.planInstruments.map((i) => ({ ...i, held: 0 })),
  quote: { ...funded.quote },
  performance: zeroPerf,
  dividends: { upcoming: [], projectedMonthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], byHolding: [], withholding: funded.dividends.withholding, w8benSigned: false },
  weekMoves: { asml: { from: 0, to: 0, pct: 0, eur: 0 }, marketGain: 0, deposits: 0 },
  week: { range: "5 – 11 Jun 2026", start: 0, end: 0, deposits: 0, market: 0, marketPct: 0, cspxPct: 0, holdings: [], allocation: [], past: [] },
  income: { received2026: 0, projected12m: 0, from: [], beforeTax: true, yieldPct: 0 },
};
const VARIANTS: Record<Exclude<Variant, "funded">, Record<string, unknown>> = {
  new: {
    ...emptyCommon,
    portfolio: { total: 0, invested: 0, cash: { total: 0, eur: 0, usd: 0, usdInEur: 0, usdEurRate: 0.918, fxFee: 0 }, day: { pnl: 0, pct: 0, previousClose: 0 }, cost: 0, unrealised: 0, unrealisedPct: 0,
      assetClass: [], currency: [{ label: "EUR", share: 0 }] },
    ledger: { month: "June 2026", opening: 0, closing: 0, deployed: 0, net: 0, entries: [] },
    ticket: { ...funded.ticket, availableToTrade: 0 },
    transfers: { withdrawExample: { amount: 0, fee: 0, note: "1st of 2 free withdrawals in June", cashAfter: 0 }, depositExample: { amount: 500, cashAfter: 500 } },
    transferLog: [],
    activity: [{ at: "12 Jun 2026, 09:40", kind: "Identity verified", detail: "Passport · Portugal" }, { at: "12 Jun 2026, 09:31", kind: "Account opened", detail: "V-2841-07 · cash account, EUR" }],
  },
  cash: {
    ...emptyCommon,
    portfolio: { total: 1000, invested: 0, cash: { total: 1000, eur: 1000, usd: 0, usdInEur: 0, usdEurRate: 0.918, fxFee: 0 }, day: { pnl: 0, pct: 0, previousClose: 1000 }, cost: 0, unrealised: 0, unrealisedPct: 0,
      assetClass: [{ label: "Cash", detail: "Available to trade", value: 1000, share: 100 }], currency: [{ label: "EUR", share: 100 }] },
    ledger: { month: "June 2026", opening: 0, closing: 1000, deployed: 0, net: 1000, entries: [{ date: "2026-06-03", label: "Deposit", amount: 1000, status: "settled" }] },
    ticket: { ...funded.ticket, availableToTrade: 1000 },
    transfers: { withdrawExample: { amount: 500, fee: 0, note: "1st of 2 free withdrawals in June", cashAfter: 500 }, depositExample: { amount: 500, cashAfter: 1500 } },
    transferLog: [{ ref: "8842", kind: "deposit", amount: 1000, date: "3 Jun 2026", iso: "2026-06-03", time: "09:47", status: "settled", method: "Bank Transfer · SEPA", bank: "Northwind Bank · PT50 •••• 4821" }],
    activity: [{ at: "3 Jun 2026, 09:47", kind: "Deposit cleared", detail: "€1,000.00 from Northwind ••••4821" }, { at: "2 Jun 2026, 16:20", kind: "Identity verified", detail: "Passport · Portugal" }, { at: "2 Jun 2026, 16:02", kind: "Account opened", detail: "V-2841-07 · cash account, EUR" }],
  },
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
/** The live dataset every screen reads. Starts as the funded account. */
export const dataset: Dataset = clone(funded) as Dataset;
const FUNDED: Dataset = clone(funded) as Dataset;
let current: Variant = "funded";

/** Copy `src` into `dst` in place: objects recurse, arrays keep their identity, everything else is assigned. */
function assignDeep(dst: Record<string, unknown>, src: Record<string, unknown>) {
  for (const [k, v] of Object.entries(src)) {
    const t = dst[k];
    if (Array.isArray(v) && Array.isArray(t)) t.splice(0, t.length, ...clone(v));
    else if (v && typeof v === "object" && !Array.isArray(v) && t && typeof t === "object" && !Array.isArray(t)) assignDeep(t as Record<string, unknown>, v as Record<string, unknown>);
    else dst[k] = clone(v);
  }
}
export function applyVariant(v: Variant) {
  assignDeep(dataset as unknown as Record<string, unknown>, FUNDED as unknown as Record<string, unknown>);
  if (v !== "funded") assignDeep(dataset as unknown as Record<string, unknown>, VARIANTS[v]);
  current = v;
}
export const variant = () => current;
/** True when the account holds nothing (new customer or cash only). */
export const noHoldings = () => current !== "funded";

/* ---------- formatting (en-GB, minus sign, euros) ---------- */

const nf = (d: number) => new Intl.NumberFormat("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
/** 21,928.05 / −312.60 */
export const num = (n: number, digits = 2) => (n < 0 ? "−" : "") + nf(digits).format(Math.abs(n));
/** €48,203.11 / −€312.60 */
export const eur = (n: number, digits = 2) => (n < 0 ? "−€" : "€") + nf(digits).format(Math.abs(n));
/** +€80.86 / −€18.20 */
export const eurSigned = (n: number) => (n > 0 ? "+" : "") + eur(n);
/** +0.37% / −0.35% */
export const pct = (n: number, digits = 2) => (n > 0 ? "+" : n < 0 ? "−" : "") + nf(digits).format(Math.abs(n)) + "%";
/** +2,433.82 / −312.60 */
export const signed = (n: number, digits = 2) => (n > 0 ? "+" : "") + num(n, digits);
/** 12 Jun 2026 */
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "12 Jun 2026". Built by hand: some browsers print "Sept" for September in en-GB. */
export const date = (iso: ISODate) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MON[m - 1]} ${y}`; };
