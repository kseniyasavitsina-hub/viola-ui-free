import { dataset as d, eur, pct } from "@/lib/dataset";

/**
 * A stand-in for your AI backend: answers a few questions from the dataset, with a source on every answer.
 * Replace `answer()` with a call to your model. Keep the rules: answer from the customer's own account,
 * say where the figures come from, never advise what to buy or sell.
 */
export function answer(q: string): { text: string; source: string } {
  const s = q.toLowerCase();
  const p = d.portfolio, pf = d.performance;
  if (/perform|return|this year|ytd/.test(s))
    return {
      text: `Your portfolio is up ${pf.ytd.pct}% this year (+${eur(pf.ytd.eur)}), against +${pf.ytd.benchmark}% for the ${pf.benchmark}. Over one year it's up ${pf.oneYear}%, ${pf.vsBenchmarkPp}pp ahead.`,
      source: "Portfolio → Performance, time-weighted return.",
    };
  if (/commission|fee|order/.test(s))
    return {
      text: `In June you paid ${eur(3)} in commission across 2 filled orders: ORD-1047 (VWCE ×5, ${eur(3)}) and ORD-1053 (VWCE ×1, ${eur(0)}). Commission is ${eur(d.account.commission)} per order, booked with the first fill. Plan executions cost ${eur(d.planRules.feePerExecution)} each.`,
      source: "Orders → June 2026, filled orders.",
    };
  if (/w-?8ben|dividend|withh|income/.test(s))
    return {
      text: `You've received ${eur(d.income.received2026)} in dividends this year; ${eur(d.income.projected12m)} is projected over the next 12 months from ASML and MSFT, before tax. Your W-8BEN form isn't signed, so 30% would be withheld on MSFT dividends instead of 15%.`,
      source: "Portfolio → Income, dividend calendar and Settings.",
    };
  if (/asml|fell|fall|drop/.test(s)) {
    const m = d.weekMoves.asml;
    return {
      text: `From 5 to 11 Jun ASML fell from ${eur(m.from)} to ${eur(m.to)}, ${pct(m.pct)} or ${eur(m.eur)} on your 6.2 shares. Your other holdings rose, so the portfolio gained ${eur(d.weekMoves.marketGain)} from market moves that week.`,
      source: "Prices XETRA, 5–11 Jun 2026; weekly report of 12 Jun.",
    };
  }
  if (/concentrat|largest|diversif|split|weight/.test(s)) {
    const [top, second] = d.holdings;
    return {
      text: `${top.ticker} is your largest position at ${top.weight}% of the portfolio, followed by ${second.ticker} at ${second.weight}%. ETFs are ${p.assetClass[0].share}%, stocks ${p.assetClass[1].share}% and cash ${p.assetClass[2].share}%.`,
      source: "Portfolio → Holdings, weights at 12 Jun 2026.",
    };
  }
  if (/cash|available|invest/.test(s))
    return {
      text: `You have ${eur(p.cash.total)} available to trade: ${eur(p.cash.eur)} in EUR and USD ${p.cash.usd.toFixed(2)} (${eur(p.cash.usdInEur)}). A ${d.ledger.entries[4].label.toLowerCase()} of ${eur(-d.ledger.entries[4].amount)} is pending.`,
      source: "Transfers → June 2026 ledger.",
    };
  if (/today|day/.test(s))
    return {
      text: `Today you're up ${eur(p.day.pnl)} (${pct(p.day.pct)}) on the 11 Jun close of ${eur(p.day.previousClose)}. VWCE did most of it, ${eur(d.holdings[0].dayPnl)}.`,
      source: "Portfolio → Holdings, day P&L, prices XETRA 10:14 WEST.",
    };
  return {
    text: "I can answer questions about your own account: performance, holdings, cash and today's moves. I can't recommend what to buy or sell.",
    source: "Viola help.",
  };
}
