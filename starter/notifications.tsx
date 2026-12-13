"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Bell, BellOff, CheckCheck, CircleX, FileText, Landmark, ShieldAlert, SlidersHorizontal, Sparkle, TriangleAlert } from "lucide-react";
import { Sheet } from "@/components/viola/sheet";
import { ButtonGroup } from "@/components/viola/button-group";
import { Button } from "@/components/viola/button";
import { Checkbox } from "@/components/viola/checkbox";
import { toast } from "@/components/viola/toast";
import { cn } from "@/lib/cn";
import { dataset as d, eur, variant } from "@/lib/dataset";
import { useStarter } from "./shell";

/**
 * Notifications — Figma 🖥️ States › Notifications — Bell dropdown (2547:2186), Full page (2547:2599), Empty (2547:3081).
 * Built from the dataset (orders, transfers, triggered price alerts, the weekly report and the June statement), so they
 * follow the account variant: a new customer has none. Read state is kept for the session.
 */
export type Note = { id: string; cat: "Orders" | "Transfers" | "Alerts" | "Account" | "AI"; title: string; amount?: string; sub: string; when: string; group: "Today" | "This week" | "Earlier"; href: string; cta: string; icon: React.ComponentType<{ size?: number; className?: string }>; warn?: boolean; unread?: boolean };

export function buildNotes(w8ben: boolean): Note[] {
  if (variant() === "new") return [];
  const out: Note[] = [];
  if (variant() === "funded") {
    out.push({ id: "weekly", cat: "AI", title: "Weekly summary ready", sub: "AI-generated · not investment advice", when: "09:45", group: "Today", href: "/dashboard/insights/report", cta: "Read summary", icon: Sparkle, unread: true });
    out.push({ id: "statement", cat: "Account", title: "Statement ready", sub: "Activity — 1 – 12 Jun 2026 · PDF · 198 KB", when: "09:41", group: "Today", href: "/documents/statement", cta: "Open statement", icon: FileText, unread: true });
  }
  const day = (iso: string) => Number(iso.slice(8));
  const grp = (iso: string) => (iso === "2026-06-12" ? "Today" : day(iso) >= 8 && iso.startsWith("2026-06") ? "This week" : "Earlier") as Note["group"];
  const short = (dateLabel: string) => dateLabel.replace(" 2026", "");
  for (const t of d.transferLog.filter((x) => x.iso.startsWith("2026-06"))) {
    out.push(t.kind === "withdrawal"
      ? { id: `t-${t.ref ?? t.iso}`, cat: "Transfers", title: t.status === "pending" ? "Withdrawal in progress" : "Withdrawal sent", amount: eur(-t.amount), sub: `to Northwind Bank •••• 4821${t.status === "pending" ? " · arrives by 15 Jun" : ""}`, when: `${short(t.date)}, ${t.time}`, group: grp(t.iso), href: `/transfers?transfer=${t.ref}`, cta: "View transfer", icon: Landmark, unread: t.status === "pending" }
      : { id: `t-${t.ref ?? t.iso}`, cat: "Transfers", title: "Deposit received", amount: eur(t.amount), sub: "from Northwind Bank •••• 4821", when: `${short(t.date)}, ${t.time}`, group: grp(t.iso), href: t.ref ? `/transfers?transfer=${t.ref}` : "/transfers/history", cta: "View transfer", icon: Landmark });
  }
  for (const a of d.alerts.filter((x) => x.status === "triggered")) {
    const m = a.note?.match(/Reached (€[\d,.]+) on (\d+ \w+) \d{4}, ([\d:]+)/);
    out.push({ id: `a-${a.ticker}`, cat: "Alerts", title: `Price alert · ${a.ticker} ${a.condition} ${eur(a.target)}`, sub: m ? `Reached ${m[1]}` : "Triggered", when: m ? `${m[2]}, ${m[3]}` : "", group: "This week", href: "/markets/alerts", cta: "View alert", icon: Bell });
  }
  if (variant() === "funded" && !w8ben) out.push({ id: "w8ben", cat: "Account", title: "W-8BEN not signed", sub: "US dividends are withheld at 30% until you sign", when: "10 Jun, 08:00", group: "This week", href: "/documents/tax/w8ben", cta: "Sign form", icon: ShieldAlert, warn: true });
  for (const o of [...d.orders].filter((x) => x.status === "filled" || x.status === "expired").reverse()) {
    const iso = `2026-06-${String(parseInt(o.placed)).padStart(2, "0")}`;
    out.push(o.status === "filled"
      ? { id: `o-${o.id}`, cat: "Orders", title: `Order filled · Buy ${o.shares} ${o.ticker}`, amount: eur(o.total!), sub: `${o.shares} share${o.shares === 1 ? "" : "s"} at ${eur((o.total! - o.commission) / o.shares)}${o.commission ? `, incl. ${eur(o.commission)} fee` : ""} · ${o.id}`, when: `${short(o.placed)}, ${o.at}`, group: grp(iso), href: `/trade/orders/${o.id}`, cta: "View order", icon: FileText }
      : { id: `o-${o.id}`, cat: "Orders", title: `Order expired · ${o.ticker}`, sub: `Limit ${eur(o.limit!)} not reached · ${o.id}`, when: `${short(o.placed)}, ${o.at}`, group: grp(iso), href: `/trade/orders/${o.id}`, cta: "View order", icon: CircleX });
  }
  const order = { Today: 0, "This week": 1, Earlier: 2 };
  const ts = (n: Note) => { const m = n.when.match(/^(\d+) \w+, ([\d:]+)$/); return m ? Number(m[1]) * 10000 + Number(m[2].replace(":", "")) : 120000 + Number(n.when.replace(":", "")); };
  return out.sort((a, b) => order[a.group] - order[b.group] || ts(b) - ts(a));
}

/* read state for the session */
let readIds = new Set<string>();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
/** Unread count for the sidebar badge. Takes w8ben directly because the shell renders the sidebar outside its own context. */
export function useUnreadCount(w8ben: boolean) {
  const [, force] = React.useState(0);
  React.useEffect(() => { const f = () => force((x) => x + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return buildNotes(w8ben).filter((n) => n.unread && !readIds.has(n.id)).length;
}

export function useNotes() {
  const { w8ben } = useStarter();
  const [, force] = React.useState(0);
  React.useEffect(() => { const f = () => force((x) => x + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  const notes = buildNotes(w8ben).map((n) => ({ ...n, unread: !!n.unread && !readIds.has(n.id) }));
  return { notes, unread: notes.filter((n) => n.unread).length, markRead: (id: string) => { readIds.add(id); emit(); }, markAll: () => { readIds = new Set([...readIds, ...notes.map((n) => n.id)]); emit(); } };
}

export function NoteRow({ n, onOpen, compact }: { n: Note; onOpen: () => void; compact?: boolean }) {
  const Icon = n.icon;
  return (
    <li className={cn("flex gap-3 border-t border-border-subtle first:border-t-0", compact ? "px-4 py-3" : "px-4 py-4", n.unread && "bg-accent-primary-subtle")}>
      <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-md", n.warn ? "bg-semantic-warning-subtle text-semantic-warning" : "bg-bg-surface text-icon-muted ring-1 ring-border-subtle")}><Icon size={14} aria-hidden /></span>
      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <span className="flex items-start justify-between gap-3"><span className="text-label-strong text-text-primary">{n.title}</span><span className="flex shrink-0 items-center gap-2 text-caption-default tnum text-text-muted">{n.when}{n.unread && <span className="size-[6px] rounded-full bg-accent-primary" aria-label="Unread" />}</span></span>
        <span className="text-caption-default text-text-secondary">{n.amount && <strong className="mr-1 text-body-small tnum text-text-primary">{n.amount}</strong>}{n.sub}</span>
        <Link href={n.href} onClick={onOpen} className="inline-flex w-fit items-center gap-1 rounded-sm text-caption-medium text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">{n.cta}<ArrowRight size={12} aria-hidden /></Link>
      </span>
    </li>
  );
}

export function NotesEmpty() {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-[40px] text-center">
      <span className="inline-flex size-[36px] items-center justify-center rounded-lg border border-border-default text-icon-muted"><BellOff size={16} aria-hidden /></span>
      <span className="text-label-strong text-text-primary">You&apos;re all caught up</span>
      <span className="max-w-[260px] text-caption-default text-text-secondary">Orders, transfers, price alerts and statements will show up here.</span>
    </div>
  );
}

/** Opens the notifications side panel from anywhere: the header bell, the phone menu, Settings › Preferences. */
export const openNotifications = (view: "list" | "settings" = "list") => window.dispatchEvent(new CustomEvent("viola-notifications", { detail: view }));

const PREF_KEY = "viola-notification-prefs";
export const NOTE_PREFS_DEFAULT: Record<string, [boolean, boolean]> = { "Order filled": [true, true], "Transfer cleared": [true, true], "Price alert triggered": [false, true], "Statement ready": [true, false], "New sign-in": [true, true] };
const readPrefs = (): Record<string, [boolean, boolean]> => { try { return { ...NOTE_PREFS_DEFAULT, ...JSON.parse(localStorage.getItem(PREF_KEY) ?? "{}") }; } catch { return NOTE_PREFS_DEFAULT; } };

/** Bell in the page header (desktop). Phones open the same panel from the menu. */
export function NotificationsBell(_: { align?: "start" | "end" } = {}) {
  const { unread } = useNotes();
  const { mobile } = useStarter();
  if (mobile) return null;
  return (
    <button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-haspopup="dialog" onClick={() => openNotifications()}
      className="relative inline-flex size-[36px] cursor-pointer items-center justify-center rounded-lg border border-border-default bg-button-secondary-bg text-icon-nav outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-accent-primary">
      <Bell size={16} aria-hidden />
      {unread > 0 && <span className="absolute -right-[6px] -top-[6px] inline-flex size-[18px] items-center justify-center rounded-full bg-accent-primary text-caption-medium text-text-on-accent">{unread}</span>}
    </button>
  );
}

/**
 * The notifications side panel (420 px, like Deposit), rendered once by the shell. Two views in the same panel:
 * the list (All · Unread, Mark all as read, grouped Today / This week / Earlier) and Notification settings
 * (email and push per type, Cancel / Save). There is no separate notifications page.
 */
export function NotificationsPanel() {
  const { notes, unread, markRead, markAll } = useNotes();
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<"list" | "settings">("list");
  const [tab, setTab] = React.useState<"all" | "unread">("all");
  const [saved, setSaved] = React.useState(NOTE_PREFS_DEFAULT);
  const [draft, setDraft] = React.useState(NOTE_PREFS_DEFAULT);
  React.useEffect(() => {
    const on = (e: Event) => { const v = (e as CustomEvent).detail === "settings" ? "settings" : "list"; const p = readPrefs(); setSaved(p); setDraft(p); setView(v); setOpen(true); };
    window.addEventListener("viola-notifications", on); return () => window.removeEventListener("viola-notifications", on);
  }, []);
  // Old /notifications links: the route leaves a flag and goes to the dashboard; open once we've landed.
  const path = usePathname();
  React.useEffect(() => {
    let flag = false; try { flag = sessionStorage.getItem("viola-open-notifications") === "1"; sessionStorage.removeItem("viola-open-notifications"); } catch {}
    if (flag) { const t = setTimeout(() => openNotifications(), 50); return () => clearTimeout(t); }
  }, [path]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const save = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(draft)); } catch {} setSaved(draft); toast({ tone: "success", title: "Notification settings saved" }); setView("list"); };
  const shown = notes.filter((n) => tab === "all" || n.unread);
  const groups = (["Today", "This week", "Earlier"] as const).map((g) => [g, shown.filter((n) => n.group === g)] as const).filter(([, l]) => l.length);
  const settings = view === "settings";
  return (
    <Sheet open={open} onOpenChange={setOpen} title={settings ? "Notification settings" : "Notifications"}
      subtitle={settings ? "How Viola tells you about each kind of event" : unread ? `${unread} new · newest first` : "All caught up"}
      onBack={settings ? () => { setDraft(saved); setView("list"); } : undefined}
      footerStart={settings ? undefined : <Button variant="ghost" iconLeft={SlidersHorizontal} onClick={() => setView("settings")}>Notification settings</Button>}
      footer={settings ? <><Button variant="secondary" disabled={!dirty} onClick={() => setDraft(saved)}>Cancel</Button><Button disabled={!dirty} onClick={save}>Save</Button></> : undefined}>
      {settings ? (
        <>
          <ul className="-mx-6 border-y border-border-subtle">
            <li className="flex items-center justify-between gap-3 bg-bg-surface-subtle px-6 py-2 text-caption-table-header uppercase text-text-muted"><span>Event</span><span className="flex gap-6"><span className="w-[52px]">Email</span><span className="w-[52px]">Push</span></span></li>
            {Object.entries(draft).map(([k, [em, push]]) => (
              <li key={k} className="flex items-center justify-between gap-3 border-t border-border-subtle px-6 py-3 text-body-small text-text-primary">
                <span>{k}</span>
                <span className="flex gap-6">
                  <span className="w-[52px]"><Checkbox aria-label={`${k} by email`} checked={em} onCheckedChange={(v) => setDraft({ ...draft, [k]: [v, push] })} /></span>
                  <span className="w-[52px]"><Checkbox aria-label={`${k} as push`} checked={push} onCheckedChange={(v) => setDraft({ ...draft, [k]: [em, v] })} /></span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-caption-default text-text-secondary">In-app notifications are always on. Security notices (new sign-ins, password changes) are always emailed to {d.account.customer.email}.</p>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <ButtonGroup aria-label="Show" options={[{ value: "all", label: `All · ${notes.length}` }, { value: "unread", label: `Unread · ${unread}` }]} value={tab} onValueChange={setTab} />
            <button type="button" disabled={!unread} onClick={markAll} className="inline-flex cursor-pointer items-center gap-1 rounded-sm text-caption-medium text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary disabled:cursor-default disabled:text-text-muted">Mark all as read<CheckCheck size={12} aria-hidden /></button>
          </div>
          {groups.length ? groups.map(([g, list]) => (
            <section key={g} className="flex flex-col gap-2">
              <h3 className="text-caption-medium uppercase text-text-muted">{g}</h3>
              <ul className="-mx-6 border-y border-border-subtle [&>li]:px-6">{list.map((n) => <NoteRow key={n.id} n={n} compact onOpen={() => { markRead(n.id); setOpen(false); }} />)}</ul>
            </section>
          )) : <NotesEmpty />}
        </>
      )}
    </Sheet>
  );
}
export { TriangleAlert };
