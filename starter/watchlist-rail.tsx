"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Plus, Settings2, X } from "lucide-react";
import { Button } from "@/components/viola/button";
import { InstrumentList } from "@/components/viola/cards";
import { Menu } from "@/components/viola/menu";
import { ScrollArea } from "@/components/viola/scroll-area";
import { toast } from "@/components/viola/toast";
import { dataset as d, eur, num, pct } from "@/lib/dataset";
import { funds, isFund } from "@/lib/funds";
import { dayEur } from "@/lib/markets";
import { NewWatchlistModal } from "./holding-dialogs";
import { useStarter } from "./shell";

/** Day change in units, same sign and colour as the % column. */
const unitChange = (m: { ticker: string; price: number; dayPct: number }) => { const v = m.price >= 10 ? dayEur(m) : m.price - m.price / (1 + m.dayPct / 100); const a = Math.abs(v); return `${v >= 0 ? "+" : "−"}${a >= 1 ? num(a) : a.toFixed(a >= 0.1 ? 2 : 4)}`; };
/** The list picked in the rail, kept while moving between Portfolio tabs. */
let picked = "favorites";

/**
 * The Watchlist rail every Portfolio tab shares (Figma 🖥️ Portfolio: Watchlist + Cryptocurrencies) — a 420 px docked side panel like the others,
 * with × to close. The "Watchlist" button in the Portfolio header shows or hides it; the choice is remembered.
 * A side panel (order ticket, position…) takes its place while open.
 */
/** `overlay` (phones): shown full screen from Portfolio's Watchlist button, with a close button; opening an instrument closes it. */
export function WatchlistRail({ overlay, onClose }: { overlay?: boolean; onClose?: () => void } = {}) {
  const router = useRouter();
  const { rail, setRail, lists, setLists, openTicket } = useStarter();
  const [list, setListState] = React.useState(picked);
  const setList = (v: string) => { picked = v; setListState(v); };
  const [creating, setCreating] = React.useState(false);

  const quote = (t: string) => { const h = d.holdings.find((x) => x.ticker === t); if (h) return { ticker: t, name: h.name, price: h.last, dayPct: h.dayPct }; const m = d.markets.find((x) => x.ticker === t); if (m) return { ticker: t, name: m.name, price: m.price, dayPct: m.dayPct }; return isFund(t) ? { ticker: t, name: funds[t].short, price: funds[t].price, dayPct: funds[t].pct } : null; };
  const rows = (ts: string[]) => ts.map(quote).filter((x) => x !== null);
  const [fav, ...others] = lists;
  const held = d.holdings.map((h) => ({ ticker: h.ticker, name: h.name, price: h.last, dayPct: h.dayPct }));
  const custom = others.find((l) => l.id === list);
  const watch = custom ? rows(custom.tickers) : list === "holdings" ? held : rows(fav?.tickers ?? []);
  const crypto = d.markets.filter((m) => m.kind === "crypto");
  const open = (t: string) => { onClose?.(); if (isFund(t)) router.push(`/fund/${t}`); else openTicket({ ticker: t }); };

  return (
    <ScrollArea as="aside" aria-label="Watchlist and cryptocurrencies" className={overlay ? "h-full w-full bg-bg-surface" : (rail ? "" : "md:hidden ") + "max-md:hidden md:[body[data-side-panel]:not([data-rail-front])_&]:hidden w-full shrink-0 border-t border-border-default bg-bg-surface md:h-dvh md:w-[420px] md:border-l md:border-t-0"} viewportClassName="flex flex-col gap-6 px-6 pb-6 pt-[17px] [&>*]:shrink-0">
      <InstrumentList title="Watchlist" onSelect={open}
        action={<span className="flex items-center gap-2">
          <Menu width={232} trigger={(t) => <Button size="sm" variant="ghost" iconRight={ChevronDown} {...t}>{custom ? custom.name : list === "holdings" ? "My holdings" : "Favorites"}</Button>} items={[
            { label: "Favorites", meta: String(fav?.tickers.length ?? 0), checked: !custom && list !== "holdings", onSelect: () => setList("favorites") },
            { label: "My holdings", meta: String(held.length), checked: list === "holdings", onSelect: () => setList("holdings") },
            ...others.map((l) => ({ label: l.name, meta: String(l.tickers.length), checked: list === l.id, onSelect: () => setList(l.id) })),
            "separator",
            { label: "New watchlist", icon: Plus, onSelect: () => setCreating(true) },
            { label: "Manage watchlists", icon: Settings2, onSelect: () => { onClose?.(); router.push("/markets/watchlists"); } },
          ]} />
          {/* closes like every side panel; the header's Watchlist button brings it back */}
          <button type="button" onClick={() => (overlay ? onClose?.() : setRail(false))} aria-label="Close watchlist" className={(overlay ? "inline-flex " : "hidden md:inline-flex ") + "size-6 cursor-pointer items-center justify-center rounded-sm text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary"}><X size={16} aria-hidden /></button>
        </span>}
        rows={watch.map((m) => ({ ticker: m.ticker, name: m.name, price: eur(m.price), change: unitChange(m), day: pct(m.dayPct) }))} />
      <InstrumentList title="Cryptocurrencies" onSelect={(t) => { onClose?.(); openTicket({ ticker: t }); }}
        rows={crypto.map((m) => ({ ticker: m.ticker, name: m.name, price: eur(m.price), change: unitChange(m), day: pct(m.dayPct) }))} />
      <div aria-hidden className="hidden h-[56px] md:block" />
      {creating && <NewWatchlistModal onClose={() => setCreating(false)} onCreate={(name, tickers) => {
        const id = `wl-${Date.now()}`;
        setLists((ls) => [...ls, { id, name, tickers }]); setList(id); setCreating(false);
        toast({ tone: "success", title: `${name} created`, description: `${tickers.length} instrument${tickers.length > 1 ? "s" : ""}. Switch lists from the menu above the watchlist.` });
      }} />}
    </ScrollArea>
  );
}
