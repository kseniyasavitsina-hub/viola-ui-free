"use client";

import * as React from "react";
import { useStarter, type Alert } from "./shell";
import { inst } from "@/lib/markets";
import { useRouter } from "next/navigation";
import { Bell, Minus, Plus } from "lucide-react";
import { Sheet } from "@/components/viola/sheet";
import { Button } from "@/components/viola/button";
import { ButtonGroup } from "@/components/viola/button-group";
import { Input } from "@/components/viola/input";
import { Tag } from "@/components/viola/tag";
import { Table, CellNumber, CellTwoRow } from "@/components/viola/table";
import { toast } from "@/components/viola/toast";
import { cn } from "@/lib/cn";
import { funds, isFund, vwceLots } from "@/lib/funds";
import { dataset as d, date, eur, num, pct, signed, type Holding } from "@/lib/dataset";

/**
 * Holding actions from the Dashboard row menu: the position panel, price alerts and tax lots.
 * Every figure comes from lib/dataset.ts. VWCE's tax lots are its seven buys (lib/funds.ts, Figma Fund › Position) and add up
 * to the cost basis; the other holdings show one lot at average cost.
 */

function Rows({ rows, panel }: { rows: [string, React.ReactNode, string?][]; panel?: boolean }) {
  return (
    <dl className={cn("flex flex-col divide-y divide-border-subtle", panel && "rounded-lg bg-bg-surface-subtle px-3")}>
      {rows.map(([k, v, tone]) => (
        <div key={k} className="flex items-center justify-between gap-4 py-[10px]">
          <dt className="text-body-small-regular text-text-secondary">{k}</dt>
          <dd className={cn("text-right text-number-table tnum", tone === "+" ? "text-semantic-positive" : tone === "-" ? "text-semantic-negative" : "text-text-primary")}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * A holding's side panel. "Open tax lots" switches the same panel to the lots view; its back arrow, × or Escape
 * return to the position. The Dashboard's "View tax lots" opens it straight on the lots view.
 */
export function PositionSheet({ h, onClose, onTrade, onAlert, initialView = "position" }: { h: Holding; onClose: () => void; onTrade: (side: "buy" | "sell") => void; onAlert: () => void; initialView?: "position" | "lots" }) {
  const [view, setView] = React.useState(initialView);
  React.useEffect(() => setView(initialView), [initialView, h.ticker]);
  const q = h.ticker === d.quote.ticker ? d.quote : null;
  const avg = h.avgCost ?? h.cost / h.shares;
  const upct = h.unrealisedPct ?? (h.unrealised / h.cost) * 100;
  const tone = (v: number) => (v < 0 ? "-" : "+");
  if (view === "lots") return (
    <Sheet open onOpenChange={(o) => !o && setView("position")} onBack={() => setView("position")} title={`${h.ticker} tax lots`}
      subtitle={`Nothing sold in 2026, so realised P&L is ${eur(0)}. If you sell, the oldest shares go first (FIFO).`}
      footer={<Button variant="secondary" onClick={() => setView("position")}>Back to position</Button>}>
      <LotsTable h={h} />
      <Rows rows={[["Lots", String(lots(h).length)], ["Shares", num(h.shares, 1)], ["Cost basis", eur(h.cost)], ["Unrealised", `${signed(h.unrealised)} (${pct(upct, 1)})`, tone(h.unrealised)]]} />
      <p className="text-caption-default text-text-secondary">Costs are before commission. The same lots are in Documents › Tax documents.</p>
    </Sheet>
  );
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={`${h.ticker} position`} badge={<Tag>{h.kind}</Tag>} subtitle={`${h.name} · ${eur(h.last)} · ${pct(h.dayPct)} today`}
      footerStart={<Button variant="ghost" size="sm" iconLeft={Bell} onClick={onAlert}>Price alert</Button>}
      footer={<><Button variant="secondary" iconLeft={Minus} onClick={() => onTrade("sell")}>Sell</Button><Button iconLeft={Plus} onClick={() => onTrade("buy")}>Buy</Button></>}>
      <div className="flex flex-col gap-1">
        <span className="text-caption-medium uppercase text-text-muted">Market value</span>
        <span className="text-display-hero tnum text-text-primary">{eur(h.value)}</span>
        <span className={cn("text-body-strong tnum", h.unrealised < 0 ? "text-semantic-negative" : "text-semantic-positive")}>{signed(h.unrealised)} ({pct(upct, 1)}) unrealised</span>
      </div>
      <Rows rows={[
        ["Shares", num(h.shares, 1)],
        ["Average cost", eur(avg)],
        ["Cost basis", eur(h.cost)],
        ["Today", `${signed(h.dayPnl)} (${pct(h.dayPct)})`, tone(h.dayPnl)],
        ["Weight in portfolio", `${h.weight}%`],
        ["Income", h.income === "accumulating" ? "Accumulating · reinvested in the fund" : "Distributing · none paid yet in 2026"],
        ...(q ? ([["Bid", `${eur(q.bid)} × ${num(q.bidSize, 0)}`], ["Ask", `${eur(q.ask)} × ${num(q.askSize, 0)}`]] as [string, string][]) : []),
      ]} />
      <div className="flex flex-col gap-2">
        <h3 className="text-title-card text-text-primary">Tax lots</h3>
        <LotsTable h={h} />
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setView("lots")}>Open tax lots</Button>
      </div>
      <p className="text-caption-default text-text-secondary">Prices {d.asOf.prices}, {d.asOf.label}.</p>
    </Sheet>
  );
}

function lots(h: Holding) {
  if (h.ticker !== "VWCE") return [{ id: "Before June 2026", date: "Before June 2026", shares: h.shares, cost: h.cost }];
  // VWCE's FIFO lots (Figma Fund › Position), newest first
  return [...vwceLots].reverse().map((l) => ({ id: l.date, date: `${date(l.date)} · ${l.shares === 1 ? "1 share" : `${num(l.shares, 1)} shares`} at ${eur(l.price)}`, shares: l.shares, cost: l.cost }));
}

function LotsTable({ h }: { h: Holding }) {
  const ls = lots(h);
  // one lot = the whole position, so it uses the position's own value (6.2 × €840.39 rounds a cent away from €5,210.44)
  const rows = ls.map((l) => { const value = ls.length === 1 ? h.value : +(l.shares * h.last).toFixed(2); return { ...l, value, pnl: +(value - l.cost).toFixed(2) }; });
  return (
    <div className="-mx-6 min-w-0 [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th:first-child]:pl-6 [&_th:last-child]:pr-6">{/* full panel width, no side gaps */}
      <Table caption={`${h.ticker} tax lots`} headerHeight={36} rowHeight={52} rows={rows} rowKey={(r) => r.id} columns={[
        { key: "d", header: "Bought", cell: (r) => <CellTwoRow title={r.date.split(" · ")[0]} subtitle={r.date.split(" · ")[1] ?? `${num(r.shares, 1)} shares at average cost`} /> },
        // shares are in each lot's second line ("26.7 shares at €157.10"), so the table fits the 420 px panel
        { key: "c", header: "Cost", align: "right", width: 92, cell: (r) => <CellNumber value={eur(r.cost)} /> },
        { key: "p", header: "Unrealised", align: "right", width: 92, cell: (r) => <CellNumber pnl value={signed(r.pnl)} /> },
      ]} />
    </div>
  );
}

export function TaxLotsModal({ h, onClose }: { h: Holding; onClose: () => void }) {
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={`${h.ticker} tax lots`}
      description={`Nothing has been sold in 2026, so realised P&L is ${eur(0)}. If you sell, the oldest shares go first (FIFO).`}
      footer={<Button onClick={onClose}>Done</Button>}>
      <LotsTable h={h} />
      <p className="text-caption-default text-text-secondary">Costs are before commission. Lots add up to the cost basis of {eur(h.cost)}.</p>
    </Sheet>
  );
}

export function PriceAlertModal({ ticker, onClose, edit }: { ticker: string; onClose: () => void; /** Edit this alert instead of adding one. */ edit?: Alert }) {
  const { alerts, setAlerts } = useStarter();
  const router = useRouter();
  const price = d.holdings.find((h) => h.ticker === ticker)?.last ?? inst(ticker)?.price ?? d.markets.find((m) => m.ticker === ticker)?.price ?? (isFund(ticker) ? funds[ticker].price : 0);
  const existing = alerts.filter((a) => a.ticker === ticker && a !== edit);
  const [cond, setCond] = React.useState<"above" | "below">(edit?.condition === "below" ? "below" : "above");
  const [target, setTarget] = React.useState(num(edit && edit.condition !== "moves" ? edit.target : price * 1.05));
  const first = React.useRef(true);
  React.useEffect(() => { if (first.current && edit) { first.current = false; return; } first.current = false; setTarget(num(price * (cond === "above" ? 1.05 : 0.95))); }, [cond, price, edit]);
  const t = Number(target.replace(/,/g, ""));
  const err = !(t > 0) ? "Enter a price" : cond === "above" && t <= price ? `Set it above today's ${eur(price)}` : cond === "below" && t >= price ? `Set it below today's ${eur(price)}` : null;
  const dist = t > 0 ? Math.abs(t / price - 1) * 100 : 0;
  const label = (a: (typeof existing)[number]) => (a.condition === "moves" ? `Moves ${a.target.toFixed(0)}% in a day` : `Price ${a.condition} ${eur(a.target)}`);
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title={edit ? `Edit ${ticker} alert` : `Price alert for ${ticker}`}
      description={`Today ${eur(price)}. You get a push and an email when it's reached. Alerts never place a trade.`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!!err} onClick={() => {
        onClose();
        const next: Alert = { ticker, condition: cond, target: t, status: "active", created: d.asOf.date };
        setAlerts((a) => (edit ? a.map((x) => (x === edit ? { ...next, created: edit.created } : x)) : [next, ...a]));
        toast({ tone: "success", title: edit ? "Alert updated" : "Alert set", description: `${ticker} ${cond} ${eur(t)} · ${dist.toFixed(1)}% to go.`, action: { label: "All alerts", onClick: () => router.push("/markets/alerts") } });
      }}>{edit ? "Save alert" : "Set alert"}</Button></>}>
      {existing.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-caption-medium uppercase text-text-muted">Your {ticker} alerts</span>
          {existing.map((a) => (
            <div key={a.created} className="flex items-center justify-between gap-3 rounded-lg bg-bg-surface-subtle px-3 py-[10px]">
              <span className="flex flex-col gap-px">
                <span className="text-body-small text-text-primary">{label(a)}</span>
                <span className="text-caption-default text-text-secondary">{a.note ?? `Created ${date(a.created)}`}</span>
              </span>
              <Tag tone={a.status === "active" ? "accent" : "default"}>{a.status === "active" ? "Active" : a.status === "triggered" ? "Triggered" : "Paused"}</Tag>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-[6px]">
        <span className="text-label-default text-text-primary">Notify me when the price is</span>
        <div><ButtonGroup aria-label="Condition" value={cond} onValueChange={setCond} options={[{ value: "above", label: "Above" }, { value: "below", label: "Below" }]} /></div>
      </div>
      <Input label="Target price" numeric inputMode="decimal" suffix="EUR" value={target} onChange={(e) => setTarget(e.target.value)} error={err ?? undefined}
        caption={err ? undefined : `${dist.toFixed(1)}% ${cond === "above" ? "above" : "below"} today's price`} />
    </Sheet>
  );
}

/** New watchlist: a name and the instruments to follow. */
export function NewWatchlistModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, tickers: string[]) => void }) {
  const [name, setName] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>([]);
  const all = d.markets;
  const err = !name.trim() ? "Give it a name" : !picked.length ? "Pick at least one instrument" : null;
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} title="New watchlist"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!!err} onClick={() => onCreate(name.trim(), picked)}>Create watchlist</Button></>}>
      <Input label="Name" placeholder="e.g. Chips" value={name} onChange={(e) => setName(e.target.value)} />
      <fieldset className="flex flex-col gap-2">
        <legend className="pb-2 text-label-default text-text-primary">Instruments · {picked.length} picked</legend>
        <div className="flex flex-wrap gap-2">
          {all.map((m) => {
            const on = picked.includes(m.ticker);
            return (
              <button key={m.ticker} type="button" aria-pressed={on} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== m.ticker) : [...p, m.ticker]))}
                className={cn("inline-flex h-[28px] items-center gap-1 rounded-full border px-3 text-label-default outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent-primary",
                  on ? "border-accent-primary-border bg-accent-primary-subtle text-accent-primary" : "border-border-default text-text-secondary hover:bg-bg-hover")}>
                {on && <Plus size={12} className="rotate-45" aria-hidden />}{m.ticker}
              </button>
            );
          })}
        </div>
      </fieldset>
    </Sheet>
  );
}
