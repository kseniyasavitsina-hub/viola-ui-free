"use client";
import { SettingsTabs } from "@/starter/settings-tabs";
import { DocumentsNav } from "@/starter/documents";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowUp, Bell, ChevronRight, Download, FileText, LogOut, Plus, RotateCcw } from "lucide-react";
import { AIIcon } from "@/components/viola/ai";
import { Avatar } from "@/components/viola/avatar";
import { Button } from "@/components/viola/button";
import { ButtonGroup } from "@/components/viola/button-group";
import { Select } from "@/components/viola/select";
import { Sheet } from "@/components/viola/sheet";
import { Tag } from "@/components/viola/tag";
import { toast } from "@/components/viola/toast";
import { Toggle } from "@/components/viola/toggle";
import { cn } from "@/lib/cn";
import { dataset as d, eur } from "@/lib/dataset";
import { saveText } from "@/starter/documents";
import { useNotes } from "@/starter/notifications";
import { useStarter } from "@/starter/shell";
import { Disclaimer, IconTile, MCard, MHead, MList, MListRow, MPage, MRows, MActions } from "./ui";

/* ── Documents ─────────────────────────────────────────────────────── */

const DOWNLOADS = [
  { title: "Activity — June 2026", meta: "PDF · 214 KB", file: "viola-activity-june-2026.pdf" },
  { title: "Activity — Q2 2026", meta: "PDF · 486 KB", file: "viola-activity-q2-2026.pdf" },
  { title: "Trades — 2026 YTD", meta: "CSV · 38 KB", file: "viola-trades-2026-ytd.csv" },
];
const TYPES = [
  ["Activity statement", "Holdings, transactions, performance and balances."],
  ["Mark-to-market summary", "A mark-to-market P&L view of your account."],
  ["Realised summary", "Realised and unrealised P&L in one view."],
  ["Dividend report", "Distributions, withholding and reclaim status."],
  ["Trade confirmation", "Intraday and historical trades in your account."],
];

/** Documents — Figma 📱 Mobile › Documents (2349:435). */
export function MobileDocuments() {
  const router = useRouter();
  const [daily, setDaily] = React.useState(true);
  const [monthly, setMonthly] = React.useState(true);
  const accumulating = d.holdings.filter((h) => h.income === "accumulating").map((h) => h.ticker);
  const paying = d.holdings.filter((h) => h.income === "distributing").map((h) => h.ticker);
  const download = (x: (typeof DOWNLOADS)[number]) => {
    saveText(x.file.replace(/\.pdf$/, ".txt"), [`Viola — ${x.title}`, `Account ${d.account.id} · ${d.account.customer.name}`, `Generated 12 Jun 2026, 10:14 WEST`, "", `Opening cash ${eur(d.ledger.opening)} · closing ${eur(d.ledger.closing)}`]);
    toast({ tone: "success", title: "Download started", description: x.title });
  };
  const toggle = (label: string, on: boolean, set: (v: boolean) => void) => { set(on); toast({ tone: "success", title: on ? `${label} on` : `${label} off`, description: on ? `We’ll email it to ${d.account.customer.email}.` : "You can still download it here." }); };

  return (
    <MPage>
      <MHead title="Documents" sub={`Statements and reports · account ${d.account.id}`}>
        <MActions items={[{ label: "New statement", icon: Plus, primary: true, onClick: () => { toast({ tone: "success", title: "Statement ready", description: "Activity — 1 – 12 Jun 2026 · PDF", action: { label: "Open", onClick: () => router.push("/documents/statement") } }); } }]} />
      </MHead>
      <DocumentsNav />
      <MCard title="Quick downloads">
        <MList>{DOWNLOADS.map((x) => <MListRow key={x.title} lead={<IconTile icon={FileText} />} title={x.title} sub={x.meta} value={<Button size="sm" variant="secondary" icon={Download} aria-label={`Download ${x.title}`} onClick={() => download(x)} />} />)}</MList>
      </MCard>
      <MCard title="Statement delivery">
        <MList>
          <MListRow lead={<IconTile icon={Bell} />} title="Daily activity statement" sub="Sent each trading day" value={<Toggle checked={daily} aria-label="Daily activity statement" onCheckedChange={(v) => toggle("Daily statement", v, setDaily)} />} />
          <MListRow lead={<IconTile icon={Bell} />} title="Monthly activity statement" sub="Sent on the 1st" value={<Toggle checked={monthly} aria-label="Monthly activity statement" onCheckedChange={(v) => toggle("Monthly statement", v, setMonthly)} />} />
        </MList>
      </MCard>
      <MCard title="Tax summary 2026" action={<span className="text-caption-default text-text-secondary">Year to date</span>}>
        <MRows rows={[["Realised gains", eur(0)], ["Dividends received", eur(d.income.received2026)]]} />
        <p className="text-body-small-regular text-text-secondary">Both are zero because nothing has been sold this year. {accumulating.join(" and ")} reinvest their dividends, and {paying.join(" and ")} haven’t paid one since you bought them.</p>
        <Disclaimer>This is a summary of your own records, not tax advice.</Disclaimer>
      </MCard>
      <MCard title="Statement types">
        <MList>{TYPES.map(([t, s]) => <MListRow key={t} href="/documents/statement" title={t} sub={s} value={<ChevronRight size={16} className="text-icon-muted" aria-hidden />} />)}</MList>
      </MCard>
    </MPage>
  );
}

/* ── Settings ──────────────────────────────────────────────────────── */

/** Settings — Figma 📱 Mobile › Settings (2349:654). Profile tab; Security and Preferences open their own pages. */
export function MobileSettings() {
  const router = useRouter();
  const { twoStep, setTwoStep, w8ben } = useStarter();
  const [alertsOn, setAlertsOn] = React.useState(true);
  const [notes, setNotes] = React.useState({ fills: true, alerts: true, statement: true });
  const [extra, setExtra] = React.useState(false);
  const [kind, setKind] = React.useState("Joint account");
  const c = d.account.customer;
  const left = [!twoStep && "turn on two-step sign-in", !w8ben && "sign the W-8BEN form for US-listed holdings such as MSFT"].filter(Boolean) as string[];
  const done = 5 - left.length;
  const saved = (t: string, on: boolean) => toast({ tone: "success", title: `${t} ${on ? "on" : "off"}` });

  return (
    <MPage>
      <MHead title="Settings" sub="Profile, security and notifications" />
      <SettingsTabs />
      <MCard>
        <div className="flex items-center gap-4">
          <Avatar size="lg" initials={c.initials} className="size-[56px]" />
          <div className="flex min-w-0 flex-col gap-px">
            <span className="text-body-emphasis text-text-primary">{c.name}</span>
            <span className="text-caption-default text-text-secondary">Cash account · {d.account.id}</span>
            <span className="text-caption-default text-text-secondary">Matosinhos, Portugal</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => router.push("/settings/preferences")}>Edit profile</Button>
          <Button size="sm" variant="secondary" iconLeft={Plus} onClick={() => setExtra(true)}>Open another account</Button>
        </div>
      </MCard>
      <MCard title="Account setup" action={<span className="text-caption-default text-text-secondary">{done} of 5 steps</span>}>
        <span className="h-[6px] rounded-full bg-border-default"><span className="block h-full rounded-full bg-accent-primary" style={{ width: `${(done / 5) * 100}%` }} /></span>
        <p className="text-body-small-regular text-text-secondary">{left.length ? `${left.length === 2 ? "Two steps" : "One step"} left: ${left.join(", and ")}.` : "All done. Your account is fully set up."}</p>
        {!w8ben && <Button size="sm" variant="secondary" className="w-fit" onClick={() => router.push("/documents/tax/w8ben")}>Sign W-8BEN</Button>}
      </MCard>
      <MCard title="Profile details" menu={[{ label: "Edit details", onSelect: () => router.push("/settings/preferences") }, { label: "Address and tax residence", onSelect: () => router.push("/settings/funding") }]}>
        <MRows rows={[["Email", c.email], ["Phone", <span key="p" className="inline-flex items-center gap-2">+351 ••• ••• 214<Tag>Verified</Tag></span>], ["Country", d.account.country], ["Account", `${d.account.id} · cash, EUR`], ["Trade confirmations", "Email and PDF"]]} />
      </MCard>
      <MCard title="Security" menu={[{ label: "Security settings", onSelect: () => router.push("/settings/security") }]}>
        {!twoStep && <div className="flex gap-3 rounded-lg border border-semantic-warning-border bg-semantic-warning-subtle px-3 py-2 text-body-small text-text-primary"><AlertTriangle size={16} className="mt-px shrink-0 text-semantic-warning" aria-hidden />Two-step sign-in is off. Anyone with your password can sign in from a new device.</div>}
        <MList>
          <MListRow title="Two-step sign-in" sub="Ask for a code from your phone at every new sign-in" value={<Toggle checked={twoStep} aria-label="Two-step sign-in" onCheckedChange={(v) => { setTwoStep(v); toast({ tone: "success", title: v ? "Two-step sign-in is on" : "Two-step sign-in is off", description: v ? "We’ll ask for a code at every new sign-in." : undefined }); }} />} />
          <MListRow title="New sign-in alerts" sub="Email and push when a new device signs in" value={<Toggle checked={alertsOn} aria-label="New sign-in alerts" onCheckedChange={(v) => { setAlertsOn(v); saved("New sign-in alerts", v); }} />} />
        </MList>
      </MCard>
      <MCard title="Notifications" menu={[{ label: "All notification settings", onSelect: () => router.push("/settings/preferences") }]}>
        <MList>
          {([["fills", "Order fills", "When an order fills, partly or fully"], ["alerts", "Price alerts", "For instruments on your watchlist"], ["statement", "Monthly statement", "When your statement is ready, on the 1st"]] as const).map(([k, t, s]) => (
            <MListRow key={k} title={t} sub={s} value={<Toggle checked={notes[k]} aria-label={t} onCheckedChange={(v) => { setNotes((n) => ({ ...n, [k]: v })); saved(t, v); }} />} />
          ))}
        </MList>
      </MCard>
      <Button variant="secondary" iconLeft={LogOut} className="w-fit" onClick={() => router.push("/sign-in")}>Log out</Button>
      <Sheet open={extra} onOpenChange={setExtra} title="Open an additional account" description="Keep money for a different goal separate. It gets its own number, cash and statements."
        footer={<><Button variant="secondary" onClick={() => setExtra(false)}>Cancel</Button><Button onClick={() => { setExtra(false); toast({ tone: "success", title: "Application started", description: `${kind} · we'll email ${c.email} when it's open, usually within one business day.` }); }}>Start application</Button></>}>
        <Select label="ACCOUNT TYPE" value={kind} onValueChange={setKind} options={["Joint account", "Second individual account", "Account for a child"].map((x) => ({ value: x, label: x }))} />
        <p className="text-caption-default text-text-secondary">Same pricing: €3.00 per order, no custody fee. Your current account {d.account.id} doesn&apos;t change.</p>
      </Sheet>
    </MPage>
  );
}

/* ── Notifications ─────────────────────────────────────────────────── */

/** Notifications — Figma 📱 Mobile › Notifications (2620:1284). Built from the dataset, like the desktop page. */
export function MobileNotifications() {
  const router = useRouter();
  const { notes, markRead, markAll } = useNotes();
  const [tab, setTab] = React.useState<"all" | "unread" | "Orders" | "Transfers">("all");
  const unread = notes.filter((n) => n.unread);
  const rows = notes.filter((n) => tab === "all" || (tab === "unread" ? n.unread : n.cat === tab));
  return (
    <MPage>
      <MHead title="Notifications" sub={`${unread.length ? `${unread.length} new` : "All caught up"} · newest first`}>
        {unread.length > 0 && <Button size="sm" variant="secondary" onClick={markAll}>Mark all as read</Button>}
      </MHead>
      <ButtonGroup aria-label="Show" className="w-fit" options={[{ value: "all", label: "All" }, { value: "unread", label: "Unread" }, { value: "Orders", label: "Orders" }, { value: "Transfers", label: "Transfers" }]} value={tab} onValueChange={setTab} />
      <MCard className="py-1">
        <MList>
          {rows.map((n) => {
            const isNew = n.unread;
            return (
              <button key={n.id} type="button" onClick={() => { markRead(n.id); router.push(n.href); }} className="-mx-4 flex w-[calc(100%+32px)] gap-3 px-4 py-3 text-left outline-none hover:bg-bg-hover focus-visible:bg-bg-hover">
                <span className={cn("mt-[6px] size-2 shrink-0 rounded-full", isNew ? "bg-accent-primary" : "bg-transparent")} aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="flex items-baseline justify-between gap-3"><span className="text-body-strong text-text-primary">{n.title}{n.amount ? ` · ${n.amount}` : ""}</span><span className="shrink-0 text-caption-default text-text-muted">{n.group === "Today" ? n.when : n.when.split(", ")[0]}</span></span>
                  <span className="text-caption-default text-text-secondary">{n.sub}</span>
                  <span className="pt-1 text-caption-medium text-text-link">{n.cta}</span>
                </span>
                {isNew && <span className="sr-only">Unread</span>}
              </button>
            );
          })}
          {rows.length === 0 && <p className="py-8 text-center text-body-small-regular text-text-secondary">Nothing here. We’ll let you know when orders fill, money moves or an alert triggers.</p>}
        </MList>
      </MCard>
    </MPage>
  );
}

/* ── Ask Viola ─────────────────────────────────────────────────────── */

const TRY = ["How much cash do I have right now?", "What's my largest position?", "Compare against the S&P 500", "Why is my transfer still pending?"];

/** Ask Viola — Figma 📱 Mobile › Copilot (2349:570). The same conversation as the desktop panel. */
export function MobileCopilot() {
  const { copilot } = useStarter();
  const [draft, setDraft] = React.useState("");
  const end = React.useRef<HTMLDivElement>(null);
  const msgs = copilot.messages;
  React.useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);
  const send = (t: string) => { const v = t.trim(); if (v) { copilot.send(v); setDraft(""); } };
  const last = [...msgs].reverse().find((m) => m.role === "ai");
  const follow = last && last.role === "ai" && last.followups?.length ? last.followups : TRY;

  return (
    <MPage className="min-h-[calc(100dvh-53px)]">
      <MHead title="Ask Viola" sub="AI copilot · reads your account, never trades on its own"
        icon={<span className="inline-flex size-[48px] shrink-0 items-center justify-center rounded-lg bg-accent-primary-subtle"><AIIcon size={20} /></span>}>
        {msgs.length > 0 && <Button size="sm" variant="secondary" iconLeft={RotateCcw} onClick={copilot.reset}>New chat</Button>}
      </MHead>
      <div className="flex flex-col gap-4" aria-live="polite">
        {msgs.length === 0 && <p className="rounded-xl border border-border-default bg-bg-surface p-4 text-body-small-regular text-text-secondary">Ask about your portfolio, a fund, a transfer or a statement. I answer from your own account and say where each figure comes from. I never place a trade without your approval.</p>}
        {msgs.map((m, i) => m.role === "user" ? (
          <p key={i} className="ml-auto max-w-[85%] rounded-xl bg-accent-primary px-4 py-3 text-body-small text-text-on-accent">{m.text}</p>
        ) : (
          <div key={i} className={cn("flex flex-col gap-3", !m.bare && "rounded-xl border border-border-default bg-bg-surface p-4")}>
            {m.header}
            {!m.bare && <span className="flex items-center gap-2 text-label-default text-accent-primary"><AIIcon size={14} />AI-generated</span>}
            <div className="text-body-small text-text-primary">{m.text}</div>
            {m.attachment && <div className="min-w-0 overflow-x-auto">{m.attachment}</div>}
            {m.actions && <div className="flex flex-wrap gap-2">{m.actions.map((a) => <Button key={a.label} size="sm" variant="secondary" onClick={a.onClick}>{a.label}</Button>)}</div>}
            {m.source && <p className="text-caption-default text-text-secondary">{m.source}</p>}
            {m.note && <p className="text-caption-default text-text-secondary">{m.note}</p>}
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <span className="text-caption-default text-text-secondary">Try asking</span>
        <div className="flex flex-wrap gap-2">{follow.map((t) => <button key={t} type="button" onClick={() => send(t)} className="rounded-md border border-border-default bg-bg-surface px-2 py-1 text-caption-medium text-text-primary outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-accent-primary">{t}</button>)}</div>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex items-center gap-2 rounded-xl border border-border-default bg-bg-surface py-2 pl-4 pr-2 focus-within:border-accent-primary">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a question or request…" aria-label="Ask Viola" className="min-w-0 flex-1 bg-transparent text-body-small-regular text-text-primary outline-none placeholder:text-text-muted" />
        <Button type="submit" size="sm" icon={ArrowUp} aria-label="Send" disabled={!draft.trim()} />
      </form>
      <p className="text-center text-caption-default text-text-secondary">Viola AI can make mistakes. This is not investment advice.</p>
    </MPage>
  );
}
