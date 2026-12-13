"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, FileText, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/viola/button";
import { ButtonGroup } from "@/components/viola/button-group";
import { Select } from "@/components/viola/select";
import { Input } from "@/components/viola/input";
import { Alert } from "@/components/viola/alert";
import { Tag } from "@/components/viola/tag";
import { Stepper } from "@/components/viola/stepper";
import { ScrollArea } from "@/components/viola/scroll-area";
import { toast } from "@/components/viola/toast";
import { cn } from "@/lib/cn";
import { dataset as d, date, eur, num, pct, signed } from "@/lib/dataset";
import { funds, isFund, vwceLots } from "@/lib/funds";

/**
 * The order ticket — Figma 🖥️ Trade › order-ticket (2677:7174), Review (2365:2238), Order confirmation (2370:1978).
 * Opens as a right-hand panel (420 px) that pushes the page over instead of covering it; on the Dashboard it takes the
 * watchlist rail's place. Under 1024 px it floats over the page's right edge (no backdrop).
 * Three steps: ticket → review → placed. Commission is €3.00 flat. A cash account can't spend more than it holds.
 * Ask and bid are plain text: green and red are for P&L only, accent for links only.
 */

export type TicketPreset = { ticker?: string; side?: "buy" | "sell" };
export type PlacedOrder = { id: string; ticker: string; side: "buy" | "sell"; qty: number; type: "market" | "limit"; price: number; total: number; status: "working" | "filled" | "cancelled"; tif?: "day" | "gtc"; at?: string };

export type Inst = { value: string; name: string; price: number; change?: number; pct: number; held: number; avg?: number; bid?: number; bidSize?: number; ask?: number; askSize?: number };
export const instruments: Inst[] = [
  ...d.holdings.map((h) => ({ value: h.ticker, name: h.name, price: h.last, change: h.dayAbs, pct: h.dayPct, held: h.shares, avg: h.avgCost ?? +(h.cost / h.shares).toFixed(2),
    ...(isFund(h.ticker) ? { bid: funds[h.ticker].bid, bidSize: funds[h.ticker].bidSize, ask: funds[h.ticker].ask, askSize: funds[h.ticker].askSize } : {}) })),
  { value: "EUNL", name: funds.EUNL.short, price: funds.EUNL.price, change: funds.EUNL.change, pct: funds.EUNL.pct, held: 0, bid: funds.EUNL.bid, bidSize: funds.EUNL.bidSize, ask: funds.EUNL.ask, askSize: funds.EUNL.askSize },
  ...d.markets.filter((m) => !d.holdings.some((h) => h.ticker === m.ticker)).map((m) => ({ value: m.ticker, name: m.name, price: m.price, pct: m.dayPct, held: 0 })),
];

/** The dataset's ticket example (5 VWCE) for VWCE; otherwise 1 unit, or 0.1 / 0.01 / 0.001 when 1 unit is more than the cash. */
export function defaultQty(ticker: string) {
  if (ticker === d.ticket.ticker) return String(d.ticket.shares);
  const price = instruments.find((i) => i.value === ticker)?.price ?? 0;
  const q = [1, 0.1, 0.01, 0.001].find((x) => x * price + d.account.commission <= d.portfolio.cash.total) ?? 0.001;
  return String(q);
}
const parse = (s: string) => Number(s.replace(/,/g, "").replace(/\s/g, ""));
const qtyText = (q: number) => (Number.isInteger(q) ? String(q) : num(q, q * 10 % 1 ? 4 : 1).replace(/0+$/, "").replace(/\.$/, ""));

export function OrderTicketPanel({ preset, onClose, placed, onPlaced, className }: {
  preset: TicketPreset; onClose: () => void; placed: PlacedOrder[]; onPlaced: (o: PlacedOrder) => void; className?: string;
}) {
  const [step, setStep] = React.useState<"ticket" | "review" | "placed">("ticket");
  const [action, setAction] = React.useState<"buy" | "sell" | "close">(preset.side ?? "buy");
  const [ticker, setTicker] = React.useState<string>(preset.ticker ?? d.ticket.ticker);
  // Place Trade / Trade / ⌘K open the ticket with no instrument (Figma order-ticket empty state, 2677:6388)
  const [chosen, setChosen] = React.useState(!!preset.ticker);
  const [qtyStr, setQtyStr] = React.useState(defaultQty(preset.ticker ?? d.ticket.ticker));
  const [unit, setUnit] = React.useState<"shares" | "eur">("shares");
  const [type, setType] = React.useState<"limit" | "market">("limit");
  const [limitStr, setLimitStr] = React.useState(d.ticket.price.toFixed(2));
  const [tif, setTif] = React.useState<"day" | "gtc">("day");
  const [rth, setRth] = React.useState<"no" | "yes">("no");
  const [order, setOrder] = React.useState<PlacedOrder | null>(null);
  const [showLots, setShowLots] = React.useState(false);
  const ref = React.useRef<HTMLElement>(null);

  // a new preset (another Buy/Sell button) starts a fresh ticket
  React.useEffect(() => {
    const t = preset.ticker ?? d.ticket.ticker;
    setTicker(t); setChosen(!!preset.ticker); setAction(preset.side ?? "buy"); setStep("ticket"); setQtyStr(defaultQty(t)); setUnit("shares"); setType("limit");
    setLimitStr((instruments.find((i) => i.value === t)?.price ?? 0).toFixed(2)); setOrder(null);
  }, [preset]);
  React.useEffect(() => { ref.current?.querySelector<HTMLElement>("h2")?.focus(); }, [step, preset]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !(e.target as HTMLElement).closest("[role=listbox], [role=menu]")) onClose(); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const inst = instruments.find((i) => i.value === ticker)!;
  const side: "buy" | "sell" = action === "buy" ? "buy" : "sell";
  const marketPrice = side === "buy" ? inst.ask ?? inst.price : inst.bid ?? inst.price;
  const price = type === "limit" ? parse(limitStr) : marketPrice;
  const raw = parse(qtyStr);
  const qty = action === "close" ? inst.held : unit === "eur" ? (price > 0 ? Math.floor((raw / price) * 10000) / 10000 : 0) : raw;
  const gross = qty > 0 && price > 0 ? Math.round(qty * price * 100) / 100 : 0;
  const fee = gross ? d.account.commission : 0;
  const total = side === "buy" ? +(gross + fee).toFixed(2) : +(gross - fee).toFixed(2);
  const reserved = placed.filter((o) => o.side === "buy" && o.status === "working").reduce((s, o) => s + o.total, 0);
  const cash = +(d.portfolio.cash.total - placed.filter((o) => o.status === "filled").reduce((s, o) => s + (o.side === "buy" ? -o.total : o.total), 0)).toFixed(2);
  const available = +(cash - reserved).toFixed(2);
  const openOrders = d.orders.filter((o) => o.status === "working" && o.ticker === ticker).length + placed.filter((o) => o.status === "working" && o.ticker === ticker).length;
  const error =
    !(raw > 0) && action !== "close" ? "Enter a quantity above 0" :
    type === "limit" && !(price > 0) ? "Enter a limit price" :
    side === "buy" && total > available ? `More than your ${eur(available)} available to trade` :
    side === "sell" && qty > inst.held ? (inst.held ? `You hold ${num(inst.held, 1)} ${ticker}` : `You don't hold ${ticker}`) :
    null;

  const nextId = `ORD-${1064 + placed.length}`;
  function place() {
    const o: PlacedOrder = { id: nextId, ticker, side, qty, type, price, total, status: type === "market" ? "filled" : "working" };
    setOrder(o); onPlaced(o); setStep("placed");
    toast({ tone: "success", title: o.status === "filled" ? "Order filled" : "Order placed", description: `${side === "buy" ? "Buy" : "Sell"} ${qtyText(qty)} ${ticker} · ${type === "limit" ? `limit ${eur(price)}` : "market"} · ${o.id}` });
  }

  const value = d.holdings.find((h) => h.ticker === ticker)?.value ?? 0;
  const posAfter = side === "buy" ? inst.held + qty : inst.held - qty;
  const cashAfter = side === "buy" ? cash - total : cash + total;
  const weightNow = (value / d.portfolio.total) * 100;
  const weightAfter = ((value + (side === "buy" ? gross : -gross)) / (d.portfolio.total - fee)) * 100;
  const title = step === "review" ? "Review order" : step === "placed" ? (order?.status === "filled" ? "Order filled" : "Order placed") : "Order Ticket";

  return (
    <aside ref={ref} aria-label="Order ticket" className={cn("flex h-full w-full flex-col bg-bg-surface", className)}>
      <div className="flex h-[60px] shrink-0 items-center gap-2 border-b border-border-subtle px-5">
        {step === "review" && <Button variant="ghost" size="xs" icon={ArrowLeft} aria-label="Back to the ticket" onClick={() => setStep("ticket")} />}
        <h2 tabIndex={-1} className="flex-1 text-title-card text-text-primary outline-none">{title}</h2>
        <Button variant="ghost" size="xs" icon={X} aria-label="Close the order ticket" onClick={onClose} />
      </div>

      {/* overlay scrollbar: a native one would take width and shift the fields when the content grows */}
      <ScrollArea className="min-h-0 flex-1" viewportClassName="flex flex-col">
        {step === "ticket" && (
          <div className="flex flex-col gap-4 p-5">
            <Symbol value={chosen ? ticker : ""} onClear={() => setChosen(false)} onChange={(t) => { setChosen(true); setTicker(t); setQtyStr(defaultQty(t)); setLimitStr((instruments.find((i) => i.value === t)?.price ?? 0).toFixed(2)); if (!instruments.find((i) => i.value === t)?.held && action !== "buy") setAction("buy"); }} />
            {!chosen ? <EmptyTicket action={action === "sell" ? "sell" : "buy"} onAction={(a) => setAction(a)} /> : <>
            <Quote inst={inst} />
            <div className="flex flex-col gap-1">
              <span className="text-caption-medium uppercase text-text-muted">Your account</span>
              <dl className="-mx-1 flex flex-col divide-y divide-border-subtle">
                {([["Available to Trade", eur(available)], ["Settled Cash", eur(cash)], ["Position / Avg. Price", inst.held ? `${num(inst.held, 1)} / ${num(inst.avg ?? 0)}` : "—"], ["Open Orders", String(openOrders)]] as const).map(([k, v]) => (
                  <div key={k} className="flex h-[34px] items-center justify-between px-1">
                    <dt className="text-body-small text-text-secondary">{k}</dt>
                    <dd className={cn("text-number-table tnum", v === "0" || v === "—" ? "text-text-muted" : "text-text-primary")}>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <ButtonGroup aria-label="Action" size="md" value={action} onValueChange={setAction}
                options={[{ value: "buy", label: "Buy" }, { value: "sell", label: "Sell", disabled: !inst.held }, { value: "close", label: "Close", disabled: !inst.held }]} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <Input label="QUANTITY" numeric inputMode="decimal" value={action === "close" ? qtyText(inst.held) : qtyStr} disabled={action === "close"} onChange={(e) => setQtyStr(e.target.value)}
                  caption={unit === "eur" && raw > 0 && price > 0 ? `≈ ${qtyText(qty)} shares` : action === "close" ? "Your whole position" : undefined} />
                {side === "sell" && inst.held > 0 && (
                  <button type="button" aria-expanded={showLots} onClick={() => setShowLots((x) => !x)}
                    className="self-start rounded-sm text-caption-medium text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">{showLots ? "Hide lots" : "Which lots sell"}</button>
                )}
              </div>
              <Select label="UNIT" value={unit} onValueChange={(v) => { const u = v as "shares" | "eur"; if (u !== unit && raw > 0 && price > 0) setQtyStr(u === "eur" ? (raw * price).toFixed(2) : qtyText(Math.floor((raw / price) * 10000) / 10000)); setUnit(u); }}
                disabled={action === "close"} options={[{ value: "shares", label: "Shares" }, { value: "eur", label: "EUR" }]} />
              <Select label="ORDER TYPE" value={type} onValueChange={(v) => setType(v as "limit" | "market")} options={[{ value: "limit", label: "Limit" }, { value: "market", label: "Market" }]} />
              {type === "limit"
                ? <Input label="LIMIT PRICE" numeric inputMode="decimal" value={limitStr} onChange={(e) => setLimitStr(e.target.value)} />
                : <Input label="PRICE" numeric disabled readOnly value={`${num(marketPrice)} ${side === "buy" && inst.ask ? "ask" : side === "sell" && inst.bid ? "bid" : "last"}`} />}
              <Select label="TIME-IN-FORCE" value={tif} onValueChange={(v) => setTif(v as "day" | "gtc")} options={[{ value: "day", label: "Day" }, { value: "gtc", label: "Good till cancelled" }]} />
              <Select label="OUTSIDE RTH" value={rth} onValueChange={(v) => setRth(v as "no" | "yes")} options={[{ value: "no", label: "No" }, { value: "yes", label: "Yes", meta: "Pre and after market" }]} />
            </div>
            {side === "sell" && showLots && inst.held > 0 && qty > 0 && qty <= inst.held && <LotsSold ticker={ticker} qty={qty} price={price} avg={inst.avg ?? 0} held={inst.held} />}
            <div className="flex items-center justify-between rounded-lg bg-bg-surface-subtle px-4 py-3">
              <span className="text-body-small text-text-secondary">{side === "buy" ? "Estimated cost" : "Estimated proceeds"}</span>
              <span className="text-number-emphasis tnum text-text-primary">{eur(gross)}</span>
            </div>
            {error && (raw > 0 || action === "close") && <Alert tone="error">{error}.</Alert>}
            </>}
          </div>
        )}

        {step === "review" && (
          <div className="flex flex-col gap-4 p-5">
            <Stepper className="border-0 p-0" steps={[{ title: "Order" }, { title: "Review" }]} current={1} />
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-px">
                <span className="text-title-card text-text-primary">{ticker}</span>
                <span className="text-caption-default text-text-secondary">{inst.name} · XETRA</span>
              </div>
              <Tag tone="accent">{action === "close" ? "Close" : side === "buy" ? "Buy" : "Sell"}</Tag>
            </div>
            <Section title="Order summary" rows={[
              ["Side", side === "buy" ? "Buy" : "Sell"], ["Quantity", `${qtyText(qty)} ${qty === 1 ? "share" : "shares"}`], ["Order type", type === "limit" ? "Limit" : "Market"],
              [type === "limit" ? "Limit price" : "Market price", eur(price)], ["Time in force", tif === "day" ? "Day" : "Good till cancelled"], ["Exchange", "XETRA"], ["Account", `${d.account.id} · Cash (EUR)`],
            ]} />
            <Section title="Cost" rows={[[side === "buy" ? "Estimated cost" : "Estimated proceeds", eur(gross)], ["Commission", eur(fee)], [side === "buy" ? "Estimated total" : "To cash", eur(total), true],
              ...(side === "sell" && inst.avg ? [["Realised P&L (average cost)", `${signed(gross - qty * inst.avg).replace(/^([+−]?)/, "$1€")}`] as [string, string]] : [])]} />
            <Section title="Effect on account" rows={[
              ["Cash", <Change key="c" from={eur(cash)} to={eur(cashAfter)} />],
              ["Position", <Change key="p" from={qtyText(inst.held)} to={`${qtyText(+posAfter.toFixed(4))} shares`} />],
              ["Weight", <Change key="w" from={`${weightNow.toFixed(1)}%`} to={`${weightAfter.toFixed(1)}%`} />],
            ]} />
            <p className="text-caption-default text-text-secondary">
              {type === "limit" ? `A limit order fills only at ${eur(price)} or better. If it doesn't fill by the XETRA close, it ${tif === "day" ? "expires and nothing is charged" : "stays open until you cancel it"}.` : `A market order fills straight away at the best price on XETRA, around ${eur(price)}.`}
            </p>
            <Link href="/documents" className="inline-flex items-center gap-1 self-start rounded-sm text-label-default text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary"><FileText size={14} aria-hidden />Costs and charges document (PDF)</Link>
            <span className="inline-flex items-center gap-1 text-caption-medium text-text-muted"><RefreshCw size={12} aria-hidden />Price updated 10:14:05 WEST</span>
          </div>
        )}

        {step === "placed" && order && (
          <div className="flex flex-col gap-4 p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-lg bg-accent-primary-subtle text-accent-primary"><CheckCircle2 size={20} aria-hidden /></span>
              <div className="flex flex-col gap-1">
                <span className="flex items-center gap-2 text-body-strong text-text-primary">{order.status === "filled" ? "Order filled" : "Order placed"}<Tag tone="accent" icon={Clock}>{order.status === "filled" ? "Filled" : "Working"}</Tag></span>
                <span className="text-body-emphasis text-text-primary">{side === "buy" ? "Buy" : "Sell"} {qtyText(order.qty)} {order.ticker} · {order.type === "limit" ? `limit ${eur(order.price)}` : "market"} · {order.id}</span>
                <span className="text-caption-default text-text-secondary">Placed {d.asOf.label}, 10:14:32 WEST</span>
              </div>
            </div>
            <p className="text-body-small-regular text-text-secondary">
              {order.status === "working"
                ? `Your order is live on XETRA and fills at ${eur(order.price)} or better. ${eur(order.total)} is ${order.side === "buy" ? "reserved from your cash" : "what you'll receive"} until it fills or expires${tif === "day" ? " at today's close" : ""}.`
                : `${order.side === "buy" ? "Bought" : "Sold"} at ${eur(order.price)} on XETRA. ${eur(order.total)} ${order.side === "buy" ? "came out of" : "went into"} your cash.`}
            </p>
            <Section title="Receipt" rows={[["Order reference", order.id], [order.side === "buy" ? "Estimated cost" : "Estimated proceeds", eur(gross)], ["Commission", eur(fee)], [order.side === "buy" ? "Estimated total" : "To cash", eur(order.total), true]]} />
            <p className="text-caption-default text-text-muted">Commission is a flat {eur(d.account.commission)} per order, booked with the first fill.</p>
          </div>
        )}
      </ScrollArea>

      <div className="flex shrink-0 gap-3 border-t border-border-subtle p-5">
        {step === "ticket" && !chosen && <>
          <Button variant="secondary" className="flex-1" disabled>Preview</Button>
          <Button className="flex-1" disabled>Submit</Button>
        </>}
        {step === "ticket" && chosen && <>
          <Button variant="secondary" className="flex-1" disabled={!!error} onClick={() => setStep("review")}>Preview</Button>
          <Button className="flex-1" destructive={side === "sell"} disabled={!!error} onClick={place}>{action === "close" ? `Close ${ticker}` : `${side === "buy" ? "Buy" : "Sell"} ${ticker}`}</Button>
        </>}
        {step === "review" && <>
          <Button variant="secondary" className="flex-1" onClick={() => setStep("ticket")}>Edit</Button>
          <Button className="flex-1" destructive={side === "sell"} onClick={place}>Place order</Button>
        </>}
        {step === "placed" && <>
          <Button variant="secondary" className="flex-1" onClick={() => { setStep("ticket"); setOrder(null); }}>Place another order</Button>
          <Button className="flex-1" onClick={onClose}>Done</Button>
        </>}
      </div>
    </aside>
  );
}

function Section({ title, rows }: { title: string; rows: [string, React.ReactNode, boolean?][] }) {
  return (
    <div className="flex flex-col gap-1 border-t border-border-subtle pt-3 first:border-t-0 first:pt-0">
      <span className="text-caption-medium uppercase text-text-muted">{title}</span>
      <dl className="flex flex-col">
        {rows.map(([k, v, strong]) => (
          <div key={k} className="flex min-h-[28px] items-center justify-between gap-4">
            <dt className={strong ? "text-body-strong text-text-primary" : "text-body-small text-text-secondary"}>{k}</dt>
            <dd className={cn("text-right tnum text-text-primary", strong ? "text-number-emphasis" : "text-number-table")}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Change({ from, to }: { from: string; to: string }) {
  return <span className="inline-flex items-center gap-2"><span className="text-text-secondary">{from}</span><ArrowRight size={12} className="text-icon-muted" aria-label="to" /><span className="font-semibold">{to}</span></span>;
}

function Quote({ inst }: { inst: Inst }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-baseline gap-2"><span className="text-body-emphasis text-text-primary">{inst.value}</span><span className="truncate text-caption-medium text-text-muted">{inst.name}</span></span>
      <span className="flex items-baseline gap-2">
        <span className="text-number-large tnum text-text-primary">{num(inst.price)}</span>
        <span className="text-caption-medium text-text-muted">EUR</span>
        <span className={cn("text-body-small tnum", inst.pct < 0 ? "text-semantic-negative" : "text-semantic-positive")}>{inst.change !== undefined && `${signed(inst.change)} `}{pct(inst.pct)}</span>
      </span>
      {inst.ask !== undefined && (
        <span className="flex gap-4 text-caption-medium text-text-muted">
          <span>Ask <span className="text-number-table tnum text-text-primary">{num(inst.ask)}</span> × {num(inst.askSize ?? 0, 0)}</span>
          <span>Bid <span className="text-number-table tnum text-text-primary">{num(inst.bid ?? 0)}</span> × {num(inst.bidSize ?? 0, 0)}</span>
        </span>
      )}
    </div>
  );
}

/** SYMBOL: type a ticker or name, pick from the list; × clears it. */
function Symbol({ value, onChange, onClear }: { value: string; onChange: (t: string) => void; onClear: () => void }) {
  const [q, setQ] = React.useState(value);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  React.useEffect(() => setQ(value), [value]);
  const list = instruments.filter((i) => !q || q === value || `${i.value} ${i.name}`.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  const pick = (t: string) => { onChange(t); setQ(t); setOpen(false); };
  return (
    <div className="relative">
      <Input label="SYMBOL" value={q} role="combobox" iconLeft={value ? undefined : Search} placeholder="Search symbol or company name" aria-expanded={open} aria-controls="ticket-symbols" autoComplete="off"
        onChange={(e) => { setQ(e.target.value.toUpperCase()); setOpen(true); setActive(0); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => { setOpen(false); setQ(value); }, 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(list.length - 1, a + 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
          if (e.key === "Enter" && list[active]) { e.preventDefault(); pick(list[active].value); }
          if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); }
        }} />
      {q && <button type="button" aria-label="Clear symbol" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(""); setOpen(true); onClear(); }}
        className="absolute bottom-[10px] right-3 rounded-sm text-icon-muted outline-none hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary"><X size={16} aria-hidden /></button>}
      {open && list.length > 0 && (
        <ul id="ticket-symbols" role="listbox" className="absolute inset-x-0 top-full z-20 mt-1 max-h-[260px] overflow-y-auto rounded-lg border border-border-default bg-bg-surface py-1 shadow-floating">
          {list.map((i, k) => (
            <li key={i.value} role="option" aria-selected={i.value === value} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i.value)} onMouseEnter={() => setActive(k)}
              className={cn("flex items-center justify-between gap-3 px-4 py-2", k === active && "bg-bg-hover")}>
              <span className="flex min-w-0 flex-col"><span className="text-body-emphasis text-text-primary">{i.value}</span><span className="truncate text-caption-default text-text-muted">{i.name}{i.held ? ` · you hold ${num(i.held, 1)}` : ""}</span></span>
              <span className="text-number-table tnum text-text-primary">{eur(i.price)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** No instrument yet: a prompt where the quote goes, and the order fields greyed out until a symbol is picked. */
function EmptyTicket({ action, onAction }: { action: "buy" | "sell"; onAction: (a: "buy" | "sell") => void }) {
  return (
    <>
      <div className="flex min-h-[156px] flex-col items-center justify-center gap-1 rounded-lg bg-bg-surface-subtle px-8 text-center">
        <span className="text-body-emphasis text-text-secondary">No instrument selected</span>
        <span className="text-body-small text-text-muted">Enter a symbol or company name above to load the quote, chart and order details.</span>
      </div>
      <div>
        <ButtonGroup aria-label="Action" size="md" value={action} onValueChange={onAction} options={[{ value: "buy", label: "Buy" }, { value: "sell", label: "Sell" }]} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="QUANTITY" numeric disabled placeholder="0" value="" readOnly />
        <Select label="ORDER TYPE" disabled value={null} placeholder="Select" onValueChange={() => {}} options={[{ value: "limit", label: "Limit" }, { value: "market", label: "Market" }]} />
        <Select label="TIME-IN-FORCE" disabled value={null} placeholder="Select" onValueChange={() => {}} options={[{ value: "day", label: "Day" }, { value: "gtc", label: "Good till cancelled" }]} />
      </div>
    </>
  );
}

/**
 * "Which lots sell": Portuguese tax (Anexo J) sells the oldest shares first, so the lots aren't picked by hand — this
 * shows which lots a sale uses and the taxable gain they carry. Realised P&L in the app uses the average cost
 * (dataset: 5 VWCE at €166.50 → +€92.40 on €740.10), so both figures are shown.
 */
function LotsSold({ ticker, qty, price, avg, held }: { ticker: string; qty: number; price: number; avg: number; held: number }) {
  const lots = ticker === "VWCE" ? vwceLots.map((l) => ({ label: date(l.date), shares: l.shares, price: l.price })) : [{ label: "Bought before June 2026", shares: held, price: avg }];
  let left = qty;
  const used = lots.map((l) => { const n = Math.min(l.shares, Math.max(0, left)); left = +(left - n).toFixed(4); return { ...l, n }; }).filter((l) => l.n > 0);
  const taxCost = used.reduce((a, l) => a + l.n * l.price, 0);
  const taxable = qty * price - taxCost;
  const realised = qty * price - qty * avg;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border-default p-3">
      <span className="text-caption-medium uppercase text-text-muted">Sold first in, first out</span>
      <ul className="flex flex-col">
        {used.map((l) => (
          <li key={l.label} className="flex items-center justify-between gap-3 py-1 text-body-small text-text-secondary">
            <span>{l.label} · {qtyText(l.n)} of {qtyText(l.shares)} at {eur(l.price)}</span>
            <span className="text-number-table tnum text-text-primary">{eur(l.n * l.price)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-1 border-t border-border-subtle pt-2 text-body-small">
        <span className="flex justify-between text-text-secondary">Taxable gain (Anexo J)<span className={cn("text-number-table tnum", taxable < 0 ? "text-semantic-negative" : "text-semantic-positive")}>{signed(taxable)}</span></span>
        <span className="flex justify-between text-text-secondary">Realised P&amp;L at average cost {eur(avg)}<span className={cn("text-number-table tnum", realised < 0 ? "text-semantic-negative" : "text-semantic-positive")}>{signed(realised)}</span></span>
      </div>
      <span className="text-caption-default text-text-muted">Portuguese tax sells your oldest shares first, so lots can't be picked by hand.</span>
    </div>
  );
}
