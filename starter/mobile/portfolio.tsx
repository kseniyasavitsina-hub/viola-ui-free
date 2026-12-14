"use client";
import { PortfolioTabs } from "@/starter/portfolio-tabs";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowDownToLine, ArrowUpFromLine, Plus, Star, Upload } from "lucide-react";
import { AINote } from "@/components/viola/ai";
import { Button } from "@/components/viola/button";
import { ButtonGroup } from "@/components/viola/button-group";
import { Donut, LineChart, donutDot } from "@/components/viola/charts";
import { toast } from "@/components/viola/toast";
import { cn } from "@/lib/cn";
import { dataset as d, eur, eurSigned, num, pct } from "@/lib/dataset";
import { value as valueSeries, type Range } from "@/lib/performance";
import { saveText } from "@/starter/documents";
import { useStarter } from "@/starter/shell";
import { Disclaimer, Initials, MCard, MHead, MList, MListRow, MPage, MRows, MSearch, tone, MActions } from "./ui";

const fullName: Record<string, string> = { VWCE: "FTSE All-World", CSPX: "S&P 500 UCITS", ASML: "ASML Holding", MSFT: "Microsoft" };
const units = (n: number) => `${num(n, Number.isInteger(n) ? 0 : 1)} units`;
const RANGES: { value: Range; label: string }[] = [{ value: "1y", label: "12 months" }, { value: "ytd", label: "YTD" }, { value: "mtd", label: "MTD" }, { value: "7d", label: "7 days" }];

/** Portfolio — Figma 📱 Mobile › Portfolio (2348:69). */
export function MobilePortfolio() {
  const router = useRouter();
  const { openDeposit, openTicket } = useStarter();
  const [range, setRange] = React.useState<Range>("1y");
  const [note, setNote] = React.useState(true);
  const s = valueSeries(range);
  const p = d.portfolio;
  const plan = d.plans.find((x) => x.status === "active");
  const axis = (i: number) => { const l = s.labels[i]; return l.includes(" 20") && l.split(" ").length === 2 ? l.split(" ")[0] : l.replace(" 2026", ""); };

  return (
    <MPage>
      <MHead title="Portfolio" sub={`Viola Account ${d.account.id} • Cash Account`}>
        <PortfolioActions />
      </MHead>
      <PortfolioTabs />
      <ButtonGroup aria-label="Range" className="w-fit" options={RANGES} value={range} onValueChange={setRange} />
      <MCard hero title="Total value" menu={[{ label: "Open performance", onSelect: () => router.push("/dashboard/performance") }, { label: "Balances by account", onSelect: () => router.push("/dashboard/balances") }]}>
        <div className="flex flex-col gap-1">
          <span className="text-[34px] font-semibold leading-[40px] tracking-[-0.02em] tnum text-text-primary">{eur(p.total)}</span>
          <span className="text-body-small"><span className={cn("tnum", tone(p.day.pnl))}>{eurSigned(p.day.pnl)} {pct(p.day.pct)}</span> <span className="text-text-secondary">today</span></span>
        </div>
        <LineChart height={160} smooth showXAxis={6} axisLabel={axis} labels={s.labels} format={(v) => eur(v, 0)} aria-label="Portfolio value against the S&P 500"
          series={[{ name: "Portfolio", data: s.portfolio, tone: "portfolio" }, { name: "S&P 500", data: s.benchmark, tone: "benchmark" }]} />
        <div className="flex gap-4 text-caption-default text-text-secondary">
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-chart-line-portfolio" />Portfolio</span>
          <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-chart-line-benchmark" />{d.performance.benchmark}</span>
        </div>
      </MCard>
      <div className="grid grid-cols-2 gap-3">
        <MCard><span className="text-caption-default text-text-secondary">Invested</span><span className="text-[20px] font-semibold tnum text-text-primary">{eur(p.invested)}</span><span className="text-caption-default text-text-secondary">Across {d.holdings.length} positions</span></MCard>
        <MCard><span className="text-caption-default text-text-secondary">Cash</span><span className="text-[20px] font-semibold tnum text-text-primary">{eur(p.cash.total)}</span><span className="text-caption-default text-text-secondary">{num((p.cash.total / p.total) * 100, 1)}% of portfolio</span></MCard>
      </div>
      {note && plan && (
        <AINote className="p-4" label="AI-generated" source="Based on your scheduled orders and EUR cash balance. Not investment advice." onDismiss={() => setNote(false)}>
          Your monthly {eur(plan.amount, 0)} buy of {plan.ticker} runs on {plan.next?.replace(" 2026", "")}. {eur(p.cash.eur)} is available in EUR, so it is covered.
        </AINote>
      )}
      <MCard title="Holdings" action={<button type="button" onClick={() => router.push("/dashboard/balances")} className="rounded-sm text-label-strong text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">View all</button>}>
        <MList>
          {d.holdings.map((h) => (
            <MListRow key={h.ticker} onClick={() => openTicket({ ticker: h.ticker })} lead={<Initials ticker={h.ticker} />} title={h.ticker} sub={`${units(h.shares)} · ${fullName[h.ticker] ?? h.name}`}
              value={eur(h.value)} valueSub={<span className={tone(h.dayPct)}>{pct(h.dayPct)} today</span>} />
          ))}
        </MList>
      </MCard>
    </MPage>
  );
}

/** Holdings — Figma 📱 Mobile › Holdings (2348:200). Overview shows allocation and positions; Allocation by asset class; Returns sorted by unrealised P&L. */
export function MobileHoldings() {
  const { openTicket } = useStarter();
  const router = useRouter();
  const [tab, setTab] = React.useState<"overview" | "allocation" | "returns">("overview");
  const [q, setQ] = React.useState("");
  const rows = d.holdings.map((h) => ({ ...h, avg: h.avgCost ?? h.cost / h.shares, upct: h.unrealisedPct ?? (h.unrealised / h.cost) * 100 }));
  const shown = rows.filter((h) => !q || `${h.ticker} ${h.name}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => (tab === "returns" ? b.upct - a.upct : 0));
  const segs = tab === "allocation"
    ? d.portfolio.assetClass.map((a, i) => ({ label: a.label, value: a.share, color: (i + 1) as 1 | 2 | 3 }))
    : [...rows.map((h, i) => ({ label: h.ticker, value: h.weight, color: (i + 1) as 1 | 2 | 3 | 4 })), { label: "Cash", value: +((d.portfolio.cash.total / d.portfolio.total) * 100).toFixed(1), color: 5 as const }];
  const sum = +segs.reduce((s, x) => s + x.value, 0).toFixed(1);
  const exportCsv = () => {
    saveText("viola-holdings.csv", ["Ticker,Name,Units,Average cost (EUR),Value (EUR),Weight (%),Unrealised P&L (EUR)", ...rows.map((h) => [h.ticker, `"${h.name}"`, h.shares, h.avg.toFixed(2), h.value.toFixed(2), h.weight, h.unrealised.toFixed(2)].join(","))], "text/csv");
    toast({ tone: "success", title: "Download started", description: "viola-holdings.csv" });
  };

  return (
    <MPage>
      <MHead title="Portfolio" sub={`Viola Account ${d.account.id} • Cash Account`}>
        <PortfolioActions />
      </MHead>
      <PortfolioTabs />
      <MSearch value={q} onChange={setQ} placeholder="Search holdings" />
      <ButtonGroup aria-label="View" className="w-fit" options={[{ value: "overview", label: "Overview" }, { value: "allocation", label: "Allocation" }, { value: "returns", label: "Returns" }]} value={tab} onValueChange={setTab} />
      {tab !== "returns" && (
        <MCard title="Allocation" menu={[{ label: tab === "allocation" ? "By holding" : "By asset class", onSelect: () => setTab(tab === "allocation" ? "overview" : "allocation") }, { label: "Open balances", onSelect: () => router.push("/dashboard/balances?view=table") }]}>
          <div className="flex justify-center py-2">
            <Donut size={200} segments={segs} aria-label="Allocation" center={<span className="flex flex-col items-center"><span className="text-caption-default text-text-secondary">Total</span><span className="text-[20px] font-semibold tnum text-text-primary">{eur(d.portfolio.total)}</span></span>} />
          </div>
          <ul className="flex flex-col gap-3">
            {segs.map((s) => <li key={s.label} className="flex items-center justify-between text-body-small text-text-primary"><span className="flex items-center gap-3"><span className={cn("size-2 rounded-full", donutDot[s.color])} />{s.label}</span><span className="tnum">{num(s.value, 1)}%</span></li>)}
          </ul>
          <Disclaimer>Weights are of the {eur(d.portfolio.total)} total, cash included. Rounded to one decimal, so they add up to {num(sum, 1)}%.</Disclaimer>
        </MCard>
      )}
      {tab !== "allocation" && (
        <MCard title="Positions" menu={[{ label: "Export CSV", onSelect: exportCsv }, { label: "Open performance", onSelect: () => router.push("/dashboard/performance") }]}>
          <MList>
            {shown.map((h) => (
              <MListRow key={h.ticker} onClick={() => openTicket({ ticker: h.ticker })} lead={<Initials ticker={h.ticker} />} title={h.ticker} sub={`${units(h.shares)} · avg ${eur(h.avg)}`}
                value={eur(h.value)} valueSub={<span className={tone(h.unrealised)}>{eurSigned(h.unrealised)} · {pct(h.upct, 1)}</span>} />
            ))}
            {shown.length === 0 && <p className="py-6 text-center text-body-small-regular text-text-secondary">No holdings match “{q}”.</p>}
          </MList>
          <Disclaimer>Unrealised P&amp;L against average cost. Capital at risk. The value of investments can fall as well as rise.</Disclaimer>
        </MCard>
      )}
    </MPage>
  );
}

/** Insights — Figma 📱 Mobile › Insights (2620:1854). */
export function MobileInsights() {
  const router = useRouter();
  const [tab, setTab] = React.useState<"all" | "allocation" | "performance" | "events">("all");
  const [gone, setGone] = React.useState<string[]>([]);
  const vwce = d.holdings[0];
  const pp = +(d.performance.ytd.pct - d.performance.ytd.benchmark).toFixed(1);
  const stocks = d.holdings.filter((h) => h.kind === "Stock");
  const cards = [
    { id: "allocation", text: `${vwce.ticker} is ${num(vwce.weight, 1)}% of your portfolio, just above the 45% single-position level set for this account.`, src: "From your holdings, 12 Jun 2026." },
    { id: "performance", text: `Your portfolio is up ${num(d.performance.ytd.pct, 1)}% this year, ${num(pp, 1)} points ahead of the ${d.performance.benchmark}. Most of the gain came from VWCE and CSPX.`, src: `From your holdings and the ${d.performance.benchmark}, 12 Jun 2026.` },
    { id: "events", text: `${stocks.map((h) => h.ticker).join(" and ")} both report results in July. Together they’re ${num(stocks.reduce((s, h) => s + h.weight, 0), 1)}% of your portfolio.`, src: "From company calendars and your holdings, 12 Jun 2026." },
  ].filter((c) => (tab === "all" || c.id === tab) && !gone.includes(c.id));
  return (
    <MPage>
      <MHead title="Portfolio" sub={`Viola Account ${d.account.id} • Cash Account`}><PortfolioActions /></MHead>
      <PortfolioTabs />
      <ButtonGroup aria-label="Insight type" className="w-fit" options={[{ value: "all", label: "All" }, { value: "allocation", label: "Allocation" }, { value: "performance", label: "Performance" }, { value: "events", label: "Events" }]} value={tab} onValueChange={setTab} />
      {cards.map((c) => <AINote key={c.id} className="p-4" label="AI-generated · not investment advice" source={c.src} onDismiss={() => { setGone((g) => [...g, c.id]); toast({ title: "Insight hidden", action: { label: "Undo", onClick: () => setGone((g) => g.filter((x) => x !== c.id)) } }); }}>{c.text}</AINote>)}
      {cards.length === 0 && <p className="py-6 text-center text-body-small-regular text-text-secondary">Nothing new here. Insights appear when something changes in your portfolio.</p>}
      <MCard title="Weekly report">
        <MRows rows={[["Period", d.performance.weekly.range], ["Value at close", eur(d.week.end)]]} />
        <Button variant="secondary" className="w-full" onClick={() => router.push("/dashboard/insights/report")}>Open report</Button>
      </MCard>
    </MPage>
  );
}


/** The Portfolio header actions on phones — the desktop's Place Trade · Deposit · Withdraw · Watchlist, on every Portfolio tab. */
export function PortfolioActions() {
  // Same as desktop: each opens over Portfolio with a close button — the order ticket, Deposit, Withdraw and the watchlist.
  const { openTicket, openDeposit, openWithdraw, openWatchlist } = useStarter();
  return <MActions items={[
    { label: "Place Trade", icon: Plus, onClick: () => openTicket(), primary: true },
    { label: "Deposit", icon: ArrowDownToLine, onClick: openDeposit },
    { label: "Withdraw", icon: ArrowUpFromLine, onClick: openWithdraw },
    { label: "Watchlist", icon: Star, onClick: openWatchlist },
  ]} />;
}
