"use client";

import { MobilePortfolio } from "@/starter/mobile/portfolio";

import { EmptyDashboard, EmptyTab } from "@/starter/empty-account";
import { PortfolioPage } from "@/starter/portfolio-page";
import { noHoldings, variant } from "@/lib/dataset";

import * as React from "react";
import { ArrowUpRight, Bell, CircleAlert, RefreshCw, PanelRight, Info, Minus, MoreVertical, Plus, ReceiptText, Repeat } from "lucide-react";
import { Tooltip } from "@/components/viola/tooltip";
import { ScrollArea } from "@/components/viola/scroll-area";
import { PortfolioChartCard } from "@/components/viola/cards";
import { InsightsStrip } from "@/components/viola/ai";
import { Table, CellNumber, CellTwoRow, CellIconText } from "@/components/viola/table";
import { Button } from "@/components/viola/button";
import { Menu } from "@/components/viola/menu";
import { Flag } from "@/components/viola/flag";
import { toast } from "@/components/viola/toast";
import { dataset as d, eur, eurSigned, num, pct, signed } from "@/lib/dataset";
import { chartData } from "@/starter/data";
import { useStarter } from "@/starter/shell";
import { PageHeader } from "@/starter/page-header";
import { PortfolioTabs } from "@/starter/portfolio-tabs";
import { WatchlistRail } from "@/starter/watchlist-rail";
import { funds, isFund } from "@/lib/funds";
import { PositionSheet, PriceAlertModal } from "@/starter/holding-dialogs";
import { useRouter } from "next/navigation";

/**
 * Figma: 🖥️ Portfolio › "Portfolio | Dashboard | light" (1420 × 1522)
 *   sidebar 260 · main 810 (32 px padding, 24 px gap) · right rail 420 in code, the order ticket's width (Figma 350; bg/surface, border/default left, 24 px padding)
 *   main: header row · tab bar · Charts (view=Value) · ai-insights-strip · Holdings · Cash Holdings
 *   rail: Watchlist (Favorites) · Cryptocurrencies
 */


/** Day change in price units, signed with a real minus ("+3.12", "−1.50"); same colour as the %. */

function DashboardDesktop() {
  return noHoldings() ? <PortfolioPage><EmptyDashboard /></PortfolioPage> : <DashboardFunded />;
}

function DashboardFunded() {
  const { openTicket, cash, openConvert } = useStarter();
  const converted = cash.converted;
  const [insights, setInsights] = React.useState(true);
  const p = d.portfolio;
  const router = useRouter();
  const { plans, copilot } = useStarter();
  const [panel, setPanel] = React.useState<{ kind: "position" | "alert" | "lots"; ticker?: string } | null>(null);
  // "View tax lots" opens the position panel on its lots view; closing the lots goes back to the position
  const holdingOf = (t?: string) => d.holdings.find((h) => h.ticker === t);
  const managePlan = (t: string) => router.push(plans.some((p) => p.ticker === t) ? `/dashboard/recurring?plan=${t}` : `/dashboard/recurring/new?ticker=${t}`);

  return (
    // From 768 px the page is one screen tall and the portfolio column and the watchlist rail scroll separately.
    <div className="flex min-w-0 flex-1 flex-col md:h-dvh md:flex-row md:overflow-hidden">
      <ScrollArea className="min-w-0 flex-1" viewportClassName="flex flex-col gap-6 p-6 md:p-8 [&>*]:shrink-0">
        <PageHeader title="Portfolio" />
        <PortfolioTabs />

        <CardState>
  <PortfolioChartCard total={eur(p.total)} dayChange={pct(p.day.pct)} dayPnl={eurSigned(p.day.pnl)} data={chartData} lastPointLabel={d.performance.tooltip.label} activeIndex="last" showDates />
        </CardState>

        {insights && (
          <InsightsStrip onDismiss={() => setInsights(false)} source={`From your Viola holdings, orders and plans · prices ${d.asOf.prices}, ${d.asOf.label}.`} insights={[
            { text: `Your monthly ${d.plans[0].ticker} plan buys ${eur(d.plans[0].amount)} on ${d.plans[0].next!.replace(" 2026", "")} — ${eur(p.cash.total)} cash available`, tag: "Scheduled" },
            { text: `Up ${d.performance.oneYear}% over 1 year, ${d.performance.vsBenchmarkPp}pp ahead of the ${d.performance.benchmark}`, tag: `+${d.performance.vsBenchmarkPp}pp` },
            { text: `${d.holdings[0].ticker} rose ${Math.abs(d.holdings[0].dayPct)}% today — your position is +${d.holdings[0].unrealisedPct}% above average cost`, tag: "Neutral" },
          ]} />
        )}

        <section className="flex flex-col overflow-visible rounded-xl border border-border-default bg-bg-surface pb-2">
          <h3 className="px-4 pb-4 pt-5 text-title-card text-text-primary">Holdings</h3>
          <Table caption="Holdings" headerHeight={33} rowHeight={62} rows={d.holdings} rowKey={(h) => h.ticker} activeKey={copilot.highlight}
            onRowClick={(h) => (isFund(h.ticker) ? router.push(`/fund/${h.ticker}`) : setPanel({ kind: "position", ticker: h.ticker }))} columns={[
            { key: "i", header: "Instrument", cell: (h) => <CellTwoRow title={h.ticker} subtitle={h.name} /> },
            { key: "s", header: "Position", align: "right", width: 80, cell: (h) => <CellNumber value={num(h.shares, 1)} /> },
            { key: "l", header: "Last", align: "right", width: 80, cell: (h) => <CellNumber value={num(h.last)} /> },
            { key: "d", header: "Change %", align: "right", width: 90, cell: (h) => <CellNumber pnl value={pct(h.dayPct)} /> },
            { key: "v", header: "Market value", align: "right", width: 110, cell: (h) => <CellNumber value={num(h.value)} /> },
            { key: "u", header: "Unrealized P&L", align: "right", width: 110, cell: (h) => <CellNumber pnl value={signed(h.unrealised)} /> },
            { key: "a", header: <span className="sr-only">Actions</span>, align: "center", width: 48, cell: (h) => (
              // the row opens the fund page or position panel; the menu shouldn't
              <span className="inline-flex" onClick={(e) => e.stopPropagation()}><Menu trigger={(t) => <Button variant="ghost" size="xs" icon={MoreVertical} aria-label={`Actions for ${h.ticker}`} {...t} />} items={[
                ...(isFund(h.ticker) ? [{ label: "Open fund page", icon: ArrowUpRight, onSelect: () => router.push(`/fund/${h.ticker}`) }] : []),
                { label: "View position", icon: isFund(h.ticker) ? PanelRight : ArrowUpRight, onSelect: () => setPanel({ kind: "position", ticker: h.ticker }) },
                { label: `Buy ${h.ticker}`, icon: Plus, onSelect: () => openTicket({ ticker: h.ticker, side: "buy" }) },
                { label: `Sell ${h.ticker}`, icon: Minus, onSelect: () => openTicket({ ticker: h.ticker, side: "sell" }) },
                "separator",
                ...(d.planInstruments.some((i) => i.ticker === h.ticker) ? [{ label: plans.some((p) => p.ticker === h.ticker) ? "Manage recurring plan" : "Start a recurring plan", icon: Repeat, onSelect: () => managePlan(h.ticker) }] : []),
                { label: "Create price alert", icon: Bell, onSelect: () => setPanel({ kind: "alert", ticker: h.ticker }) },
                { label: "View tax lots", icon: ReceiptText, onSelect: () => setPanel({ kind: "lots", ticker: h.ticker }) },
              ]} /></span>
            ) },
          ]} />
        </section>

        <section className="flex flex-col rounded-xl border border-border-default bg-bg-surface">
          <h3 className="flex items-center gap-2 px-4 pb-4 pt-5 text-title-card text-text-primary">
            Cash Holdings
            <Tooltip position="right" content={`USD valued at €${p.cash.usdEurRate.toFixed(4)}, ${d.asOf.label}`}>
              <button type="button" aria-label="About cash holdings" className="inline-flex rounded-full text-icon-muted outline-none hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary">
                <Info size={16} aria-hidden />
              </button>
            </Tooltip>
          </h3>
          <Table caption="Cash holdings" headerHeight={34} rowHeight={45}
            rows={[
              { k: "EUR", flag: "european-union" as const, amount: num(cash.eur) },
              { k: "USD", flag: "usa" as const, amount: num(cash.usd) },
              { k: "Total Cash (in EUR)", amount: num(p.cash.total) },
            ]}
            rowKey={(r) => r.k}
            columns={[
              { key: "c", header: "Currency", cell: (r) => (r.flag ? <CellIconText leading={<Flag country={r.flag} />}>{r.k}</CellIconText> : <span className="text-body-emphasis">{r.k}</span>) },
              { key: "a", header: "Amount", align: "right", width: 160, cell: (r) => <CellNumber value={r.amount} className={r.flag ? undefined : "font-semibold"} /> },
            ]} />
          <div className="border-t border-border-default px-4 py-[14px]">
            <Button size="xs" variant="ghost" disabled={converted} onClick={openConvert}>{converted ? "All cash is in EUR" : "Convert All to EUR"}</Button>
          </div>
        </section>
        {(panel?.kind === "position" || panel?.kind === "lots") && holdingOf(panel.ticker) && <PositionSheet h={holdingOf(panel.ticker)!} onClose={() => setPanel(null)} initialView={panel.kind === "lots" ? "lots" : "position"}
          onTrade={(side) => { setPanel(null); openTicket({ ticker: panel.ticker, side }); }} onAlert={() => setPanel({ kind: "alert", ticker: panel.ticker })} />}
        {panel?.kind === "alert" && panel.ticker && <PriceAlertModal ticker={panel.ticker} onClose={() => setPanel(null)} />}
      </ScrollArea>

      <WatchlistRail />
    </div>
  );
}

/**
 * Card-level states (Figma 🖥️ States › Error — Total balance failed to load 2546:1762, Inline refresh — Stale card 2545:2221):
 * a failed card says so and retries on its own; a stale one dims with "Updated 2 min ago · refreshing" until fresh.
 * The rest of the page stays usable.
 */
function CardState({ children }: { children: React.ReactNode }) {
  const { demo, setDemo } = useStarter();
  const [retrying, setRetrying] = React.useState(false);
  React.useEffect(() => { if (!demo.stale) return; const t = setTimeout(() => setDemo({ stale: false }), 3000); return () => clearTimeout(t); }, [demo.stale, setDemo]);
  if (demo.cardError) return (
    <section className="flex min-h-[360px] flex-col items-center justify-center gap-2 rounded-xl border border-border-default bg-bg-surface p-6 text-center">
      <span className="inline-flex size-[36px] items-center justify-center rounded-full bg-semantic-negative-subtle text-semantic-negative"><CircleAlert size={16} aria-hidden /></span>
      <span className="text-label-strong text-text-primary">Total balance didn&apos;t load</span>
      <span className="max-w-[320px] text-caption-default text-text-secondary">We couldn&apos;t reach the pricing service. Everything else on this page is up to date.</span>
      <Button size="sm" variant="secondary" iconLeft={RefreshCw} disabled={retrying} className="mt-2" onClick={() => { setRetrying(true); setTimeout(() => { setRetrying(false); setDemo({ cardError: false }); }, 900); }}>{retrying ? "Retrying…" : "Retry"}</Button>
    </section>
  );
  if (!demo.stale) return <>{children}</>;
  return (
    <div className="relative" aria-busy="true">
      <div className="pointer-events-none opacity-60">{children}</div>
      <span role="status" className="absolute right-5 top-5 inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-surface px-3 py-1 text-caption-medium text-text-secondary"><RefreshCw size={12} className="animate-spin" aria-hidden />Updated 2 min ago · refreshing</span>
    </div>
  );
}

/** Phones (under 768 px) get the 📱 Mobile layout; everything else the desktop page. */
export default function Dashboard() {
  const { mobile } = useStarter();
  return mobile && !noHoldings() ? <MobilePortfolio /> : <DashboardDesktop />;
}
