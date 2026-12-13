"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronDown, CircleCheck, FileText, Undo2 } from "lucide-react";
import { AIIcon, type ChatMessage } from "@/components/viola/ai";
import { Button } from "@/components/viola/button";
import { Donut, donutDot, type DonutSegment } from "@/components/viola/charts";
import { Sheet } from "@/components/viola/sheet";
import { Tag } from "@/components/viola/tag";
import { toast } from "@/components/viola/toast";
import { cn } from "@/lib/cn";
import { dataset as d, eur, pct } from "@/lib/dataset";
import { answer } from "./assistant";
import { useStarter } from "./shell";

/**
 * Ask Viola — the Copilot states from Figma 🖥️ AI Copilot:
 *   inquiry (highlight a row · allocation donut), trade proposal → review (side panel) → order placed in the thread
 *   (ORD-1062, undo until it fills), weekly performance vs S&P 500 (table, contribution bars, 4 sources),
 *   document Q&A on statements (answer with citations · refusal · not found · unavailable).
 * A stand-in for your model: every answer comes from the dataset and names its sources; nothing is ever advice,
 * and nothing is placed until the customer approves.
 */

export type AIOrderState = "none" | "working" | "cancelled";
export type DocMark = "fees" | "trade1" | "trade2" | null;

export type Copilot = {
  messages: ChatMessage[];
  send: (text: string) => void;
  reset: () => void;
  /** Row the AI highlighted on the Dashboard holdings table. */
  highlight: string | null;
  setHighlight: (t: string | null) => void;
  proposal: "open" | "dismissed" | "approved";
  aiOrder: AIOrderState;
  dismiss: () => void;
  review: boolean;
  setReview: (o: boolean) => void;
  approve: () => void;
  undoOrder: () => void;
  unavailable: boolean;
  setUnavailable: (u: boolean) => void;
  retry: () => void;
  /** Kit demo: switch to the "Copilot unavailable" state (adds the notice to the thread). */
  goOffline: () => void;
  /** Statement line the last document answer quotes (highlighted on the statement). */
  docMark: DocMark;
  setDocMark: (m: DocMark) => void;
  /** Index of the message whose sources are open on the full page. */
  sources: number | null;
  setSources: (i: number | null) => void;
};

const w = d.week;
const ai = d.aiProposal;
const vw = d.holdings[0];

/* ---------- the engine (lives in the shell, so the panel and the full page share one conversation) ---------- */

export function useCopilotEngine(path: string): Copilot {
  const router = useRouter();
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [highlight, setHighlight] = React.useState<string | null>(null);
  const [proposal, setProposal] = React.useState<Copilot["proposal"]>("open");
  const [aiOrder, setAiOrder] = React.useState<AIOrderState>("none");
  const [review, setReview] = React.useState(false);
  const [unavailable, setUnavailable] = React.useState(false);
  const [docMark, setDocMark] = React.useState<DocMark>(null);
  const [sources, setSources] = React.useState<number | null>(null);
  const lastQ = React.useRef("");
  const onDocs = path.startsWith("/documents");

  const push = React.useCallback((...m: ChatMessage[]) => setMessages((x) => [...x, ...m]), []);

  const reply = React.useCallback((q: string): ChatMessage => {
    const s = q.toLowerCase();
    if (/^attached /.test(s))
      return { role: "ai", text: "I can't read uploaded files yet. Open the document in Documents and ask about it there; I quote the lines I use.", plain: "Can't read uploads yet." };
    if (/concentrat/.test(s))
      return {
        role: "ai", text: `${vw.ticker} is ${vw.weight}% of your portfolio, more than 1.7× the next holding, ${d.holdings[1].ticker} at ${d.holdings[1].weight}%. ETFs are ${d.portfolio.assetClass[0].share}% in all. Whether that's too much depends on your plan; I can show you the numbers.`,
        actions: [{ label: "Highlight it in Holdings", onClick: () => send("Highlight my largest position in the holdings table.") }],
        source: "Portfolio → Holdings, weights at 12 Jun 2026.",
        followups: ["How diversified is my portfolio by instrument?", "Sell part of VWCE to raise €800 in cash"],
      };
    if (/highlight/.test(s)) {
      setHighlight(vw.ticker);
      return {
        role: "ai", text: `Highlighted ${vw.ticker} — your largest position at ${vw.weight}% of the portfolio, up ${vw.unrealisedPct}% since purchase.`,
        actions: [{ label: "Undo", onClick: () => setHighlight(null) }, { label: "Explain", onClick: () => send(`Why is ${vw.ticker} my largest position?`) }],
        followups: ["Show this on the fund page instead", "Compare against the S&P 500"],
      };
    }
    if (/s&p|compare/.test(s) && !/this week/.test(s)) {
      const pf = d.performance;
      return { role: "ai", text: `Over one year you're up ${pf.oneYear}%, ${pf.vsBenchmarkPp}pp ahead of the ${pf.benchmark}. This year it's +${pf.ytd.pct}% against +${pf.ytd.benchmark}% for the index. ${vw.ticker} on its own is up ${vw.unrealisedPct}% on what you paid.`, source: "Portfolio → Performance, time-weighted return vs S&P 500.", actions: [{ label: "Open Performance", onClick: () => router.push("/dashboard/performance") }] };
    }
    if (/fund page/.test(s)) {
      router.push(`/fund/${vw.ticker}`);
      return { role: "ai", text: `Opened the ${vw.ticker} fund page: price, your position and its tax lots are there.`, plain: "Opened the fund page." };
    }
    if (/should i|before the year|pay less tax|what to sell/.test(s))
      return { role: "ai", text: <Refusal />, plain: "I can't tell you what to sell or how to plan your taxes." };
    if (/currency conversion|conversion fee|usd trade/.test(s))
      return { role: "ai", text: <NotFound />, plain: "I couldn't find this in your documents." };
    if (/raise|sell part/.test(s)) {
      setProposal("open");
      return {
        role: "ai", text: `Selling ${ai.shares} ${ai.ticker} shares raises ${eur(ai.toCash)} after commission, enough for €800. Review it before anything is placed.`,
        attachment: <ProposalCard />, plain: `Proposed: sell ${ai.shares} ${ai.ticker} at ${eur(ai.limit)}, ${eur(ai.toCash)} to cash.`,
      };
    }
    if (/fees? in june|pay in fees|fee.*june/.test(s)) {
      if (onDocs) setDocMark("fees");
      return onDocs
        ? { role: "ai", text: <FeesAnswer onCite={setDocMark} />, note: "AI-generated from this document · not tax or investment advice", plain: "You paid €3.00 in fees: the commission on your 4 Jun buy of 5 VWCE." }
        : { role: "ai", ...answer(q) };
    }
    if (/asml.*cost basis/.test(s)) {
      const a = d.holdings.find((h) => h.ticker === "ASML")!;
      return { role: "ai", text: `ASML: ${a.shares} shares bought for ${eur(a.cost)}, worth ${eur(a.value)} today, so ${eur(a.unrealised).replace("-", "−")} unrealised. A loss only counts for tax when you sell.`, source: "Portfolio → Holdings, ASML, 12 Jun 2026." };
    }
    if (/taxes withheld/.test(s))
      return { role: "ai", text: "None. No dividends were paid into your account from 1 to 12 Jun, so this statement has no withholding lines.", source: "Activity Statement, 1 – 12 Jun 2026; Portfolio → Income." };
    if (/ord-1047/.test(s))
      return { role: "ai", text: `ORD-1047, your 4 Jun buy of 5 VWCE at ${eur(166.5)}, paid ${eur(3)} commission: ${eur(835.5)} in total. It's the only commission in June; ORD-1053 had none.`, source: "Orders → ORD-1047; Activity Statement, 1 – 12 Jun 2026, p. 1." };
    if (/cash fall|june statement|explain my statement/.test(s)) {
      if (onDocs) setDocMark(null);
      return { role: "ai", text: `Cash fell from ${eur(d.ledger.opening)} on 1 Jun to ${eur(d.ledger.closing)} on 12 Jun, ${eur(d.ledger.net).replace("-", "−")}. Deposits added ${eur(1000)}, you withdrew ${eur(250)}, two VWCE buys used ${eur(999)} and fees ${eur(3)}.`, source: "Activity Statement, 1 – 12 Jun 2026 · Cash report, p. 1." };
    }
    if (/trades on my statement|explain the trades/.test(s)) {
      if (onDocs) setDocMark("trade1");
      return { role: "ai", text: `Two buys, both VWCE at ${eur(166.5)}: 5 shares on 4 Jun (${eur(832.5)} plus ${eur(3)} commission, ORD-1047) and 1 share on 5 Jun (${eur(166.5)}, no commission, ORD-1053). Your position went to 131.7 shares.`, source: "Activity Statement, 1 – 12 Jun 2026 · Trades, p. 1." };
    }
    if (/this week|week.*s&p|weekly/.test(s))
      return { role: "ai", text: <WeeklyText />, attachment: <WeeklyTable />, plain: `From 5 to 11 Jun your portfolio rose ${eur(w.end - w.start)} (+${d.performance.weekly.pct}%).`, cites: weeklySources, note: "AI-generated, not investment advice",
        actions: [{ label: "Open the weekly report", onClick: () => router.push("/dashboard/insights/report") }], followups: ["Which holding moved most?", "Show fees this month"] };
    if (/moved most/.test(s))
      return { role: "ai", text: `VWCE: it added ${eur(w.holdings[0].eur)} from 5 to 11 Jun, ${pct(w.holdings[0].pct)}. In percentage terms CSPX moved most, ${pct(w.holdings[1].pct)}. ASML was the only one down, ${pct(w.holdings[3].pct)}.`, source: "Prices XETRA and Nasdaq, 4 and 11 Jun closes." };
    if (/diversif|by instrument|split/.test(s))
      return { role: "ai", text: `${vw.ticker} is your largest position at ${vw.weight}%, followed by ${d.holdings[1].ticker} at ${d.holdings[1].weight}%. Here's the full split by instrument.`, attachment: <AllocationCard />, source: "Portfolio → Performance, By Instrument allocation." };
    if (/asml order|expire/.test(s))
      return { role: "ai", text: `ORD-1049 was a limit buy of 1 ASML at ${eur(812)}, placed on 4 Jun for the day. ASML didn't trade down to ${eur(812)} that day, so the order expired at the XETRA close (17:30 Lisbon time). Nothing was bought or charged.`, source: "Orders → ORD-1049; Settings → Activity log." };
    if (/\bter\b/.test(s)) {
      const c = d.planInstruments.find((x) => x.ticker === "CSPX")!;
      return { role: "ai", text: `TER is a fund's yearly running cost, taken from the fund's value rather than charged to you. CSPX's is ${c.ter}%: on your ${eur(d.holdings[1].value)} holding that's about ${eur(d.holdings[1].value * c.ter / 100)} a year.`, source: "Fund facts, CSPX; Portfolio → Holdings." };
    }
    if (/monthly plan|set up a plan/.test(s))
      return { role: "ai", text: `Plans buy a fixed amount on a set day, from ${eur(d.planRules.minimum)}, with a ${eur(d.planRules.feePerExecution)} fee per execution. You already have a ${eur(d.plans[0].amount)} monthly ${d.plans[0].ticker} plan; the next one runs on ${d.plans[0].next}.`, actions: [{ label: "Create a plan", onClick: () => router.push("/dashboard/recurring/new") }], source: "Portfolio → Recurring." };
    if (/xetra open/.test(s))
      return { role: "ai", text: "Yes. Today, Friday 12 Jun 2026, XETRA trades from 08:00 to 16:30 Lisbon time (09:00–17:30 CEST). The prices you see are from 10:14 WEST.", source: "XETRA trading calendar." };
    if (/what moved vwce/.test(s)) {
      const v = w.holdings[0];
      return { role: "ai", text: `VWCE rose ${pct(v.pct)} from 5 to 11 Jun, adding ${eur(v.eur)} to your portfolio — the biggest contribution of the week. Global equities rose broadly; the fund's news page lists what moved it.`, actions: [{ label: "Open VWCE news", onClick: () => router.push("/fund/VWCE/news") }], source: "Prices XETRA, 5–11 Jun 2026; weekly report of 12 Jun." };
    }
    if (/dividends taxed/.test(s))
      return { role: "ai", text: "From your account: US dividends (MSFT) have 30% withheld at source without a W-8BEN, 15% with one. Dividends go in Anexo J of your Portuguese return; Viola's tax documents list what was withheld. For your situation, talk to a tax adviser.", source: "Settings → Tax; Documents → Tax Documents." };
    if (/why is .* largest|explain/.test(s))
      return { role: "ai", text: `${vw.ticker} is ${eur(vw.value)} of your ${eur(d.portfolio.total)}: ${vw.shares} shares bought for ${eur(vw.cost)} and up ${vw.unrealisedPct}% since. Your monthly ${eur(d.plans[0].amount)} plan buys it too, so it grows fastest.`, source: "Portfolio → Holdings and Recurring." };
    const a = answer(q);
    return { role: "ai", text: a.text, source: a.source };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDocs, router]);

  const send = React.useCallback((text: string) => {
    lastQ.current = text;
    if (unavailable) return push({ role: "user", text }, offline());  // (composer is hidden while offline; kept for ask() from pages)
    push({ role: "user", text }, reply(text));
  }, [push, reply, unavailable]);

  const approve = React.useCallback(() => {
    setReview(false); setProposal("approved"); setAiOrder("working");
    push({
      role: "ai", header: <span className="inline-flex items-center gap-2 rounded-md bg-bg-surface px-2 py-[6px] text-caption-medium text-text-secondary"><CircleCheck size={14} aria-hidden />Proposed order approved · Sell {ai.shares} {ai.ticker}</span>,
      text: "You approved the order and it's now working on XETRA. Cash updates when it fills.", attachment: <PlacedCard />, note: "AI-prepared, approved by you",
      plain: `Approved: ${d.aiOrder.id}, sell ${ai.shares} ${ai.ticker}, limit ${eur(ai.limit)}.`,
    });
    toast({ tone: "success", title: `${d.aiOrder.id} placed`, description: `Sell ${ai.shares} ${ai.ticker}, limit ${eur(ai.limit)} · Day. You can undo it until it fills.` });
  }, [push]);
  const undoOrder = React.useCallback(() => {
    setAiOrder("cancelled");
    toast({ title: `${d.aiOrder.id} cancelled`, description: "Nothing was sold and no commission was charged." });
  }, []);
  const retry = React.useCallback(() => {
    setUnavailable(false);
    setMessages((m) => m.filter((x) => !(x.role === "ai" && x.bare)));
    const last = lastQ.current;
    if (last) setMessages((m) => (m.length && m[m.length - 1].role === "user" ? [...m, reply(last)] : m));
  }, [reply]);
  const goOffline = React.useCallback(() => { setUnavailable(true); push(offline()); }, [push]);
  const dismiss = React.useCallback(() => { setReview(false); setProposal("dismissed"); toast({ title: "Proposal dismissed", description: "Nothing was placed." }); }, []);
  const reset = React.useCallback(() => { setMessages([]); setHighlight(null); setDocMark(null); setSources(null); setProposal("open"); }, []);

  return { messages, send, reset, highlight, setHighlight, proposal, dismiss, aiOrder, review, setReview, approve, undoOrder, unavailable, setUnavailable, retry, goOffline, docMark, setDocMark, sources, setSources };
}

function offline(): ChatMessage {
  return { role: "ai", bare: true, text: <Offline />, plain: "Viola AI is unavailable right now." };
}

/* ---------- pieces of the thread ---------- */

function Rows({ rows, className }: { rows: [React.ReactNode, React.ReactNode, boolean?][]; className?: string }) {
  return (
    <dl className={cn("flex flex-col gap-[6px]", className)}>
      {rows.map(([k, v, strong], i) => (
        <div key={i} className="flex items-center justify-between gap-3">
          <dt className="text-caption-default text-text-secondary">{k}</dt>
          <dd className={cn("text-right text-caption-medium tnum text-text-primary", strong && "font-semibold")}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Box({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-3 rounded-lg border border-border-subtle bg-bg-surface p-3", className)}>{children}</div>;
}

const arrow = (a: string, b: string) => <span className="inline-flex items-center gap-1"><span className="text-text-muted">{a}</span><ArrowRight size={11} className="text-icon-muted" aria-hidden /><span className="font-semibold">{b}</span></span>;

function ProposalCard() {
  const { openTicket, copilot } = useStarter();
  const [how, setHow] = React.useState(true);
  if (copilot.proposal === "dismissed") return <p className="text-caption-default text-text-muted">Dismissed. Nothing was placed.</p>;
  return (
    <>
      <Box>
        <div className="flex items-center justify-between gap-2"><span className="text-label-strong text-text-primary">Proposed order</span><Tag tone="accent">AI-prepared</Tag></div>
        <Rows rows={[["Instrument", `${ai.ticker} · XETRA`, true], ["Side", "Sell", true], ["Quantity", `${ai.shares} shares`, true], ["Order type", `Limit ${eur(ai.limit)} · Day`, true],
          ["Est. proceeds", eur(ai.gross), true], ["Commission", `−${eur(ai.commission)}`, true], ["Net to cash", eur(ai.toCash), true]]} />
        <div className="h-px bg-border-subtle" />
        <Rows rows={[["Cash", arrow(eur(d.portfolio.cash.total), eur(ai.cashAfter))], [`${ai.ticker} weight`, arrow(`${ai.weightBefore}%`, `${ai.weightAfter}%`)]]} />
      </Box>
      <div className="flex flex-col gap-2 rounded-lg bg-bg-surface-subtle p-3">
        <button type="button" onClick={() => setHow((x) => !x)} aria-expanded={how} className="flex cursor-pointer items-center justify-between text-label-strong text-text-primary outline-none focus-visible:outline-2 focus-visible:outline-accent-primary">
          How I got this<ChevronDown size={14} className={cn("text-icon-muted transition-transform", how && "rotate-180")} aria-hidden />
        </button>
        {how && (
          <>
            <p className="text-caption-default text-text-secondary">€800 ÷ {eur(ai.limit)} last price = 4.8, rounded up to {ai.shares} shares. {ai.shares} × {eur(ai.limit)} = {eur(ai.gross)}, less the flat {eur(ai.commission)} commission = {eur(ai.toCash)}.</p>
            <p className="text-caption-default text-text-muted">Sources: {ai.ticker} last price, XETRA 10:14 WEST · Holdings, {d.account.id} · Viola commission schedule</p>
          </>
        )}
      </div>
      {copilot.proposal === "open" ? (
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => copilot.setReview(true)}>Review order</Button>
          <Button size="sm" variant="secondary" onClick={() => openTicket({ ticker: ai.ticker, side: "sell" })}>Adjust</Button>
          <Button size="sm" variant="ghost" onClick={copilot.dismiss}>Dismiss</Button>
        </div>
      ) : <p className="text-caption-default text-text-muted">Approved — see the order below.</p>}
      <p className="flex items-center gap-[6px] text-caption-default text-text-muted"><AIIcon size={12} />Proposed by AI. Nothing is placed until you approve.</p>
    </>
  );
}

function PlacedCard() {
  const { copilot } = useStarter();
  const cancelled = copilot.aiOrder === "cancelled";
  return (
    <>
      <Box>
        <div className="flex items-center justify-between gap-2"><span className="text-label-strong text-text-primary">Sell {ai.shares} {ai.ticker}</span>{cancelled ? <Tag>Cancelled</Tag> : <Tag tone="accent">Working</Tag>}</div>
        <Rows rows={[["Order", d.aiOrder.id, true], ["Placed", d.aiOrder.at, true], ["Type", `Limit ${eur(ai.limit)} · Day`, true], ["Est. net proceeds", eur(ai.toCash), true]]} />
        {cancelled ? <p className="text-caption-default text-text-secondary">Cancelled before it filled. Nothing was sold.</p> : (
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption-default text-text-secondary">You can undo until it fills.</span>
            <Button size="sm" variant="secondary" iconLeft={Undo2} onClick={copilot.undoOrder}>Undo</Button>
          </div>
        )}
      </Box>
      <Link href="/trade/orders" className="inline-flex w-fit items-center gap-1 rounded-xs text-label-strong text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">View in Orders<ArrowRight size={14} aria-hidden /></Link>
    </>
  );
}

function AllocationCard() {
  const segs: DonutSegment[] = [...d.holdings.map((h, i) => ({ label: h.ticker, value: h.weight, color: (i + 1) as 1 | 2 | 3 | 4 })), { label: "Cash", value: 8.0, color: 5 as const }];
  return (
    <Box className="flex-row items-center gap-4">
      <Donut size={112} segments={segs} aria-label="Portfolio by instrument" center={<><span className="text-caption-default text-text-muted">Total</span><span className="text-label-strong tnum text-text-primary">€48.2K</span></>} />
      <ul className="flex min-w-0 flex-1 flex-col gap-[6px]">
        {segs.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-caption-medium">
            <span className={cn("size-2 shrink-0 rounded-full", donutDot[s.color])} aria-hidden /><span className="flex-1 text-text-secondary">{s.label}</span><span className="tnum text-text-primary">{s.value.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </Box>
  );
}

function WeeklyText() {
  return <>From 5 to 11 Jun your portfolio rose {eur(w.end - w.start)} (+{d.performance.weekly.pct}%). {eur(w.deposits)} of that was your deposit on 9 Jun; market moves added {eur(w.market)}, or +{w.marketPct}%. CSPX, your S&amp;P 500 holding, gained {w.cspxPct.toFixed(2)}% over the same days, so the index did a little better than your mix.</>;
}

export function WeeklyTable() {
  const max = Math.max(...w.holdings.map((h) => Math.abs(h.eur)));
  const sign = (v: number) => (v >= 0 ? "+" : "−");
  const tone = (v: number) => (v >= 0 ? "text-semantic-positive" : "text-semantic-negative");
  return (
    <div className="@container flex flex-col gap-2">
      <div className="overflow-hidden rounded-lg border border-border-subtle bg-bg-surface">
        <table className="w-full border-collapse text-caption-medium">
          <thead><tr className="bg-bg-surface-subtle text-caption-table-header uppercase text-text-muted">
            <th className="px-3 py-2 text-left font-normal">Holding</th><th className="hidden px-3 py-2 text-right font-normal @md:table-cell">Weight</th><th className="px-3 py-2 text-right font-normal">Change</th><th className="px-3 py-2 text-right font-normal">Contribution</th>
          </tr></thead>
          <tbody className="tnum">
            {w.holdings.map((h) => (
              <tr key={h.ticker} className="border-t border-border-subtle">
                <td className="px-3 py-2 font-semibold text-text-primary">{h.ticker}</td><td className="hidden px-3 py-2 text-right text-text-primary @md:table-cell">{h.weight}%</td>
                <td className={cn("px-3 py-2 text-right", tone(h.pct))}>{sign(h.pct)}{Math.abs(h.pct).toFixed(2)}%</td>
                <td className={cn("px-3 py-2 text-right", tone(h.eur))}>{sign(h.eur)}{eur(Math.abs(h.eur))}</td>
              </tr>
            ))}
            <tr className="border-t border-border-subtle"><td className="px-3 py-2 font-semibold text-text-primary">Total</td><td className="hidden @md:table-cell" /><td /><td className="px-3 py-2 text-right font-semibold text-semantic-positive">+{eur(w.market)}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-bg-surface p-3">
        <span className="text-caption-default text-text-secondary">Contribution to change, € · 5–11 Jun</span>
        {w.holdings.map((h) => (
          <div key={h.ticker} className="grid grid-cols-[44px_minmax(0,1fr)_72px] items-center gap-2 text-caption-medium tnum">
            <span className="text-text-secondary">{h.ticker}</span>
            <span className="flex h-2 items-center">{h.eur < 0 ? <span className="h-2 rounded-[1px] bg-semantic-negative" style={{ width: `${(Math.abs(h.eur) / max) * 100}%` }} /> : <span className="h-2 rounded-[1px] bg-semantic-positive" style={{ width: `${(h.eur / max) * 100}%` }} />}</span>
            <span className={cn("text-right", tone(h.eur))}>{sign(h.eur)}{eur(Math.abs(h.eur))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const weeklySources: { title: string; detail: string }[] = [
  { title: `Holdings, ${d.account.id}`, detail: "Positions at close, 4 and 11 Jun 2026" },
  { title: "Prices, XETRA and Nasdaq", detail: "Closing prices, 4 and 11 Jun 2026" },
  { title: "Transfers", detail: `Deposit ${eur(100)} from Northwind ••••4821, 9 Jun` },
  { title: "Benchmark", detail: "CSPX · iShares Core S&P 500 UCITS ETF" },
];

function FeesAnswer({ onCite }: { onCite: (m: DocMark) => void }) {
  const cite = (n: number, m: DocMark) => <button type="button" onClick={() => onCite(m)} className="cursor-pointer rounded-xs text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">[{n}]</button>;
  const { copilot } = useStarter();
  const chip = (n: number, label: string, m: DocMark) => (
    <button key={n} type="button" onClick={() => onCite(m)} className={cn("cursor-pointer rounded-sm px-[6px] py-[2px] text-caption-medium outline-none focus-visible:outline-2 focus-visible:outline-accent-primary", copilot.docMark === m ? "bg-accent-primary text-text-on-accent" : "text-text-link hover:bg-accent-primary-subtle")}>{n} {label}</button>
  );
  return (
    <div className="flex flex-col gap-[10px]">
      <p>You paid {eur(3)} in fees {cite(1, "fees")}. All of it was the commission on your 4 Jun buy of 5 VWCE {cite(2, "trade1")}. Your 5 Jun buy of 1 VWCE had no fee {cite(3, "trade2")}.</p>
      <div className="flex flex-wrap gap-1">{chip(1, "Fees · p. 1", "fees")}{chip(2, "Trades · p. 1", "trade1")}{chip(3, "Trades · p. 1", "trade2")}</div>
      <Box className="gap-2">
        <span className="text-caption-default text-text-muted">Quoted from Activity Statement, 1 – 12 Jun 2026</span>
        <Rows rows={[["Fees", `−${eur(3)}`, true], ["4 Jun · Buy 5 VWCE @ 166.50 · fee €3.00", `−${eur(835.5)}`, true]]} />
      </Box>
    </div>
  );
}

function Refusal() {
  const router = useRouter();
  const { copilot } = useStarter();
  const opt = (label: string, onClick: () => void) => <button type="button" onClick={onClick} className="w-full cursor-pointer rounded-md border border-border-default bg-bg-surface px-3 py-2 text-left text-label-default text-text-primary outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-accent-primary">{label}</button>;
  return (
    <div className="flex flex-col gap-[10px]">
      <p>I can&apos;t tell you what to sell or how to plan your taxes. That&apos;s investment and tax advice, and it depends on things I can&apos;t see.</p>
      <p>Here&apos;s what I can do instead:</p>
      <div className="flex flex-col gap-[6px]">
        {opt("Show ASML's cost basis and unrealised gain", () => copilot.send("What is ASML's cost basis and unrealised gain?"))}
        {opt("List the taxes withheld in this statement", () => copilot.send("List the taxes withheld in this statement"))}
        {opt("Open your tax documents", () => router.push("/documents/tax"))}
      </div>
      <p className="text-text-secondary">For advice on your situation, talk to a licensed tax adviser in Portugal.</p>
      <p className="flex items-center gap-[6px] text-caption-default text-text-muted"><AIIcon size={12} />Viola AI doesn&apos;t give investment or tax advice</p>
    </div>
  );
}

function NotFound() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-[10px]">
      <p className="font-semibold">I couldn&apos;t find this in your documents</p>
      <p className="inline-flex items-center gap-1 text-caption-default text-text-muted"><FileText size={12} aria-hidden />Searched: Activity Statement, 1 – 12 Jun 2026</p>
      <p>This statement has no currency conversion lines. Every June trade was in EUR on XETRA, so there was nothing to convert.</p>
      <p className="text-text-secondary">Try the Transactions list filtered to USD, or ask about a period with US trades.</p>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => router.push("/documents/transactions")}>Open Transactions</Button>
        <Button size="sm" variant="ghost" onClick={() => router.push("/documents")}>Search all documents</Button>
      </div>
      <p className="flex items-center gap-[6px] text-caption-default text-text-muted"><AIIcon size={12} />AI-generated · low confidence, no matching lines found</p>
    </div>
  );
}

function Offline() {
  const { copilot } = useStarter();
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-border-default bg-bg-surface p-3">
      <p className="text-body-small-regular text-text-secondary">Viola AI is unavailable right now. Your statement, downloads and the rest of this page still work.</p>
      <Button size="sm" variant="secondary" onClick={copilot.retry}>Retry</Button>
    </div>
  );
}

/* ---------- review the AI-prepared order (side panel over the chat; Figma Copilot | Approval — Review order) ---------- */

export function ReviewOrderPanel() {
  const { copilot, openTicket } = useStarter();
  const mark = (v: React.ReactNode) => <span className="inline-flex items-center gap-[6px]"><AIIcon size={12} />{v}</span>;
  const R = ({ rows }: { rows: [string, React.ReactNode][] }) => (
    <dl className="flex flex-col gap-3">{rows.map(([k, v]) => <div key={k} className="flex items-center justify-between gap-3"><dt className="text-body-small-regular text-text-secondary">{k}</dt><dd className="text-right text-number-table tnum text-text-primary">{v}</dd></div>)}</dl>
  );
  const H = ({ children }: { children: React.ReactNode }) => <h3 className="text-caption-strong uppercase text-text-muted">{children}</h3>;
  return (
    <Sheet open={copilot.review} onOpenChange={copilot.setReview} onBack={() => copilot.setReview(false)} title="Review AI-prepared order"
      badge={<Tag tone="accent">AI-prepared</Tag>} subtitle={`Sell · ${d.planInstruments[0].fund.replace(" (Acc)", " · Acc")} · ${vw.ticker}`}
      footer={<><Button variant="secondary" onClick={() => { copilot.setReview(false); openTicket({ ticker: ai.ticker, side: "sell" }); }}>Edit</Button><Button destructive onClick={copilot.approve}>Approve and place sell order</Button></>}>
      <div className="flex gap-2 rounded-lg bg-accent-primary-subtle p-3">
        <AIIcon size={14} className="mt-[2px]" />
        <div className="flex flex-col gap-1">
          <p className="text-body-small text-text-primary">Prepared by Viola AI from your request “Sell part of VWCE to raise €800 in cash”.</p>
          <p className="text-caption-default text-text-secondary">Fields with the AI mark were filled in by AI. Check them, then approve. Nothing is placed until you do.</p>
        </div>
      </div>
      <section className="flex flex-col gap-3">
        <H>Order summary</H>
        <R rows={[["Side", mark("Sell")], ["Quantity", mark(`${ai.shares} shares`)], ["Order type", mark("Limit")], ["Limit price", mark(eur(ai.limit))], ["Time in force", mark("Day")], ["Exchange", "XETRA"], ["Account", `${d.account.id} · Cash (EUR)`]]} />
        <div className="flex flex-col gap-2 rounded-lg bg-bg-surface-subtle p-3">
          <span className="text-label-strong text-text-primary">Lot selection · average cost</span>
          <Rows rows={[["Shares sold", `${ai.shares} of ${vw.shares}`], ["Cost basis", `${eur(ai.costOfSold)} (${ai.shares} × ${eur(vw.avgCost!)})`], ["Estimated realised gain", <span key="g" className="text-semantic-positive">+{eur(ai.realised)}</span>]]} />
        </div>
      </section>
      <section className="flex flex-col gap-3 border-t border-border-subtle pt-5">
        <H>Estimated proceeds</H>
        <R rows={[["Estimated proceeds", eur(ai.gross)], ["Commission", `−${eur(ai.commission)}`], ["Estimated net proceeds", <strong key="n">{eur(ai.toCash)}</strong>]]} />
      </section>
      <section className="flex flex-col gap-3 border-t border-border-subtle pt-5">
        <H>Effect on account</H>
        <R rows={[["Cash", arrow(eur(d.portfolio.cash.total), eur(ai.cashAfter))], [`${ai.ticker} position`, arrow(`${vw.shares} shares`, `${ai.sharesAfter} shares`)], ["Portfolio weight", arrow(`${ai.weightBefore}%`, `${ai.weightAfter}%`)]]} />
      </section>
      <p className="text-caption-default text-text-secondary">A limit sell fills only at {eur(ai.limit)} or better. If it doesn&apos;t fill by the XETRA close, it expires and nothing is charged.</p>
      <p className="inline-flex items-center gap-1 text-caption-default text-text-muted"><Check size={12} aria-hidden />Price updated 10:14:05 WEST</p>
    </Sheet>
  );
}
