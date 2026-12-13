/**
 * npm run reconcile — checks that the dataset still adds up. Run it after you change any figure.
 * Every check here is one of the reconciliation rules the Figma kit is held to.
 */
import * as F from "../lib/funds";
import { performance as perfSeries, value as valueSeries } from "../lib/performance";
import { dataset as d } from "../lib/dataset";

const r2 = (n: number) => Math.round(n * 100) / 100;
const r1 = (n: number) => Math.round(n * 10) / 10;
let failed = 0;
function check(name: string, got: number, want: number) {
  const ok = Math.abs(got - want) < 0.005;
  if (!ok) failed++;
  console.log(`${ok ? "✓" : "✗"} ${name}: ${got}${ok ? "" : ` (want ${want})`}`);
}
const sum = (xs: number[]) => r2(xs.reduce((a, b) => a + b, 0));
const compound = (xs: readonly number[]) => xs.reduce((p, x) => p * (1 + x / 100), 1);
const p = d.portfolio, h = d.holdings;

check("holdings value = invested", sum(h.map((x) => x.value)), p.invested);
check("invested + cash = total", r2(p.invested + p.cash.total), p.total);
check("cash EUR + USD in EUR = cash", r2(p.cash.eur + p.cash.usdInEur), p.cash.total);
check("previous close + day P&L = total", r2(p.day.previousClose + p.day.pnl), p.total);
check("holdings day P&L = day P&L", sum(h.map((x) => x.dayPnl)), p.day.pnl);
check("day % = day P&L ÷ previous close", r2((p.day.pnl / p.day.previousClose) * 100), p.day.pct);
check("holdings cost = cost basis", sum(h.map((x) => x.cost)), p.cost);
check("holdings unrealised = unrealised", sum(h.map((x) => x.unrealised)), p.unrealised);
check("value − cost = unrealised", r2(p.total - p.cash.total - p.cost), p.unrealised);
for (const x of h) {
  // shares are shown to one decimal, so the value is checked against the shown share count, not multiplied out
  check(`${x.ticker} value ÷ last rounds to the shares shown`, r1(x.value / x.last), x.shares);
  check(`${x.ticker} weight`, r1((x.value / p.total) * 100), x.weight);
  check(`${x.ticker} value − cost = unrealised`, r2(x.value - x.cost), x.unrealised);
}
check("cash weight", r1((p.cash.total / p.total) * 100), 8.0);
check("ETFs = VWCE + CSPX", r2(h[0].value + h[1].value), p.assetClass[0].value);
check("stocks = ASML + MSFT", r2(h[2].value + h[3].value), p.assetClass[1].value);
for (const a of p.assetClass) check(`${a.label} share`, r1((a.value / p.total) * 100), a.share);

const L = d.ledger;
check("ledger: opening + movements = closing", r2(L.opening + sum(L.entries.map((e) => e.amount))), L.closing);
check("ledger: net", r2(L.closing - L.opening), L.net);
check("ledger: deployed = buys + withdrawal", -sum(L.entries.filter((e) => e.amount < 0).map((e) => e.amount)), L.deployed);

const t = d.ticket;
check("ticket: shares × price", r2(t.shares * t.price), t.estimated);
const a = d.aiProposal;
check("AI: gross − commission = to cash", r2(a.gross - a.commission), a.toCash);
check("AI: cash after", r2(p.cash.total + a.toCash), a.cashAfter);
check("AI: shares after", r1(h[0].shares - a.shares), a.sharesAfter);
check("AI: weight after", r1(((h[0].value - a.gross) / (p.total - a.commission)) * 100), a.weightAfter);
check("AI: cost of sold = shares × avg cost", r2(a.shares * h[0].avgCost!), a.costOfSold);
check("AI: realised = gross − cost of sold", r2(a.gross - a.costOfSold), a.realised);
check("withdraw example: cash after", r2(p.cash.total - d.transfers.withdrawExample.amount), d.transfers.withdrawExample.cashAfter);
check("deposit example: cash after", r2(p.cash.total + d.transfers.depositExample.amount), d.transfers.depositExample.cashAfter);

const pf = d.performance;
check("1Y return compounds from the months", r2((compound(pf.monthly) - 1) * 100), pf.oneYear);
check("YTD compounds from Jan–Jun", r1((compound(pf.monthly.slice(6)) - 1) * 100), pf.ytd.pct);
check("benchmark YTD compounds from its months", r1((compound(pf.benchmarkMonthly2026) - 1) * 100), pf.ytd.benchmark);
check("1Y gap in pp", r1(pf.oneYear - pf.benchmarkOneYear), pf.vsBenchmarkPp);
check("best month is April +3.2", Math.max(...pf.monthly), pf.bestMonth.pct);

// Chart ranges (added 8 Dec 2026)
const s7 = pf.sevenDay;
check("7D: 4 Jun close + weekly gain = 11 Jun close", r2(s7.startValue + pf.weekly.eur), p.day.previousClose);
check("7D: weekly % = weekly gain ÷ 4 Jun close", r2((pf.weekly.eur / s7.startValue) * 100), pf.weekly.pct);
check("7D: return to today", r2((p.total / s7.startValue - 1) * 100), s7.pct);
check("MTD = June in the monthly returns", pf.monthly[11], pf.mtd.pct);
check("MTD benchmark = June in the S&P months", pf.benchmarkMonthly2026[5], pf.mtd.benchmark);
check("chart 7D ends on +1.35%", r2(perfSeries("7d").portfolio.at(-1)!), s7.pct);
check("chart 7D benchmark ends on +0.9%", r2(perfSeries("7d").benchmark.at(-1)!), s7.benchmark);
check("chart 7D passes 11 Jun close", valueSeries("7d").portfolio.at(-2)!, p.day.previousClose);
check("chart MTD ends on +2.8%", r1(perfSeries("mtd").portfolio.at(-1)!), pf.mtd.pct);
check("chart MTD benchmark ends on +2.3%", r1(perfSeries("mtd").benchmark.at(-1)!), pf.mtd.benchmark);
check("chart All = 1Y", r2(perfSeries("all").portfolio.at(-1)!), pf.oneYear);
check("FX: USD × rate = USD in EUR", r2(p.cash.usd * p.cash.usdEurRate), p.cash.usdInEur);
// Plans, dividends, insights (added 8 Dec 2026)
const cspx = d.planDetails[1];
for (const e of cspx.executions.filter((x) => x.status === "filled")) check(`CSPX ${e.date}: (amount − fee) ÷ price = shares`, +((e.amount - e.fee) / e.price!).toFixed(4), e.shares!);
check("CSPX plan: shares bought", +cspx.executions.reduce((a, e) => a + (e.shares ?? 0), 0).toFixed(4), cspx.shares);
check("CSPX plan: invested", cspx.executions.reduce((a, e) => a + e.amount, 0), cspx.invested);
check("CSPX plan: commission", cspx.executions.reduce((a, e) => a + e.fee, 0), cspx.commission);
const dv = d.dividends;
check("ASML dividend = 1.60 × 6.2", r2(1.6 * 6.2), dv.upcoming[0].gross);
check("MSFT dividend USD = 0.91 × 9.1", r2(0.91 * 9.1), dv.upcoming[1].grossUsd!);
check("MSFT dividend EUR = USD × rate", r2(dv.upcoming[1].grossUsd! * p.cash.usdEurRate), dv.upcoming[1].gross);
check("projected 12 months", r2(dv.projectedMonthly.reduce<number>((a, b) => a + b, 0)), d.income.projected12m);
check("ASML share of income", r1((dv.byHolding[0].perYear / d.income.projected12m) * 100), dv.byHolding[0].share);
check("ASML yield", r2((dv.byHolding[0].perYear / h[2].value) * 100), dv.byHolding[0].yieldPct);
check("MSFT yield", r2((dv.byHolding[1].perYear / h[3].value) * 100), dv.byHolding[1].yieldPct);
check("portfolio yield", r2((d.income.projected12m / p.total) * 100), d.income.yieldPct);
const am = d.weekMoves.asml;
check("ASML 11 Jun close = last − day change", r2(h[2].last - h[2].dayAbs), am.to);
check("ASML week %", r2((am.to / am.from - 1) * 100), am.pct);
// the loss comes from unrounded prices, so allow the 1-cent rounding gap
check("ASML week € on 6.2 shares (±€0.01)", Math.abs((am.to - am.from) * h[2].shares - am.eur) <= 0.011 ? am.eur : r2((am.to - am.from) * h[2].shares), am.eur);
check("market gain = weekly − deposits", r2(pf.weekly.eur - d.weekMoves.deposits), d.weekMoves.marketGain);
check("FX: EUR after converting = total cash", r2(p.cash.eur + p.cash.usdInEur - p.cash.fxFee), p.cash.total);

// fund pages (lib/funds.ts, Figma 🖥️ Fund)
const lots = F.vwceLots;
check("VWCE lots: shares", r1(lots.reduce((a, l) => a + l.shares, 0)), h[0].shares);
check("VWCE lots: cost basis", r2(lots.reduce((a, l) => a + l.cost, 0)), h[0].cost);
lots.forEach((l) => check(`VWCE lot ${l.date}: shares × price`, r2(l.shares * l.price), l.cost));
check("VWCE orders: shares", r1(F.vwceTxns.reduce((a, t) => a + t.shares, 0)), h[0].shares);
check("VWCE total invested = cost + commission", r2(h[0].cost + F.vwceCommission), 19512.23);
check("June orders in dataset.orders: commission", d.orders.filter((o) => o.status === "filled").reduce((a, o) => a + o.commission, 0), 3);
check("June orders: commission", F.vwceTxns.filter((t) => t.date >= "2026-06-01").reduce((a, t) => a + t.commission, 0), 3);
check("June orders: amount", r2(F.vwceTxns.filter((t) => t.date >= "2026-06-01").reduce((a, t) => a + t.shares * t.price + t.commission, 0)), 1002);
check("VWCE quote = fund page price", F.funds.VWCE.price, h[0].last);
check("VWCE prev close + change", r2(F.funds.VWCE.prevClose + F.funds.VWCE.change), F.funds.VWCE.price);
check("EUNL prev close + change", r2(F.funds.EUNL.prevClose + F.funds.EUNL.change), F.funds.EUNL.price);
const hist = F.history("VWCE").filter((x) => x.date >= "2025-06-12");
check("VWCE 52W low", Math.min(...hist.map((x) => x.close)), F.funds.VWCE.low52);
check("VWCE 52W high", Math.max(...hist.map((x) => x.close)), F.funds.VWCE.high52);
check("VWCE after €1,000 plan buy (%)", r1(((h[0].value + 1000) / p.total) * 100), 47.6);
const close = (t: "VWCE" | "EUNL", iso: string) => F.history(t).find((x) => x.date === iso)!.close;
const ret = (label: string) => F.vwce.cumulative.find(([k]) => k === label)![1];
check("VWCE 1 Day = quote %", ret("1 Day"), F.funds.VWCE.pct);
check("VWCE 1 Week from 5 Jun close", r2((166.5 / close("VWCE", "2026-06-05") - 1) * 100), ret("1 Week"));
check("VWCE 1 Month from 12 May close", r2((166.5 / close("VWCE", "2026-05-12") - 1) * 100), ret("1 Month"));
check("VWCE YTD from 31 Dec close", r2((166.5 / close("VWCE", "2025-12-31") - 1) * 100), ret("Year to Date"));
check("VWCE 1Y from 12 Jun 2025 close", r2((166.5 / close("VWCE", "2025-06-12") - 1) * 100), ret("1 Year"));
check("VWCE since inception", r2((166.5 / close("VWCE", "2019-07-23") - 1) * 100), ret("Since Inception"));
check("VWCE 1Y annualized = 1Y", F.vwce.annualized[0][1], ret("1 Year"));
check("VWCE 3Y annualized", r2(((1 + ret("3 Years") / 100) ** (1 / 3) - 1) * 100), F.vwce.annualized[1][1]);
check("VWCE 5Y annualized", r2(((1 + ret("5 Years") / 100) ** (1 / 5) - 1) * 100), F.vwce.annualized[2][1]);
check("compare VWCE 1Y (1 dp)", r1(ret("1 Year")), F.compare.oneYear.VWCE);
check("compare EUNL 1Y from 12 Jun 2025 close", r1((F.funds.EUNL.price / close("EUNL", "2025-06-12") - 1) * 100), F.compare.oneYear.EUNL);
check("EUNL 52W low ≤ year-ago close", close("EUNL", "2025-06-12") >= F.funds.EUNL.low52 ? 1 : 0, 1);
const va = d.alerts.find((a) => a.ticker === "VWCE")!;
check("VWCE alert: below €165 when created (9 Jun)", close("VWCE", va.created) < va.target ? 1 : 0, 1);
check("VWCE alert: closes before it were also below, or it was created after", F.history("VWCE").filter((x) => x.date > va.created && x.date < "2026-06-10").length, 0);
const pos = F.positionSeries("all");
check("position chart ends on market value", pos[pos.length - 1].value, h[0].value);
check("position chart ends on cost basis", pos[pos.length - 1].cost, h[0].cost);

// Week 5–11 Jun (weekly report, Ask Viola)
const w = d.week;
check("week: start + deposits + market = end", r2(w.start + w.deposits + w.market), w.end);
check("week: end = 11 Jun close", w.end, p.day.previousClose);
check("week: contributions = market", r2(w.holdings.reduce((s, x) => s + x.eur, 0)), w.market);
check("week: market % of start", r2((w.market / w.start) * 100), w.marketPct);
check("week: total change €", r2(w.end - w.start), d.performance.weekly.eur);
check("week: total change %", r2(((w.end - w.start) / w.start) * 100), d.performance.weekly.pct);
check("week: ASML = weekMoves", w.holdings.find((x) => x.ticker === "ASML")!.eur, d.weekMoves.asml.eur);
check("week: start = 7D start", w.start, d.performance.sevenDay.startValue);
// AI sell
const ai = d.aiProposal;
check("AI sell: gross", r2(ai.shares * ai.limit), ai.gross);
check("AI sell: to cash", r2(ai.gross - ai.commission), ai.toCash);
check("AI sell: cash after", r2(p.cash.total + ai.toCash), ai.cashAfter);
check("AI sell: cost of sold at avg", r2(ai.shares * h[0].avgCost!), ai.costOfSold);
check("AI sell: realised (gross − cost at average, before commission)", r2(ai.gross - ai.costOfSold), ai.realised);
check("orders: June commission", d.orders.filter((o) => o.status === "filled").reduce((s, o) => s + o.commission, 0), 3);

// Performance and risk
check("risk: contribution by holding = YTD return", r2(d.performance.risk.contribution.reduce((s, [, v]) => s + v, 0)), d.performance.ytd.eur);

console.log(failed ? `\n${failed} check(s) failed` : "\nEverything reconciles.");
process.exit(failed ? 1 : 0);
