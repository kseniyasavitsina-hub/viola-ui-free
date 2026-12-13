"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, UserRound, LayoutDashboard, LogOut, Palette, ArrowLeftRight, ChartNoAxesColumn, CircleAlert, ClipboardList, Columns2, LogIn, UserPlus, Construction, Copy, FlaskConical, Loader, LockKeyhole, MapPinOff, RefreshCw, Unplug, MoveHorizontal, SquarePen, Wifi, WifiOff, FileText, LineChart, Moon, PanelLeftClose, PanelLeftOpen, PieChart, Settings, Sparkle, Sun, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { Sidebar, type SidebarItem } from "@/components/viola/sidebar";
import { MobileNav } from "@/components/viola/mobile-nav";
import { Button } from "@/components/viola/button";
import { Menu } from "@/components/viola/menu";
import { ConnectionBanner, KycBanner, RouteSkeleton, SessionExpiredModal } from "./states";
import { Avatar } from "@/components/viola/avatar";
import { Toaster, toast } from "@/components/viola/toast";
import { CommandPalette, useCommandPaletteShortcut } from "@/components/viola/command-palette";
import { ChatLauncher, ChatPanel, type ChatMessage } from "@/components/viola/ai";
import { applyVariant, type Variant, dataset as d, eur, pct } from "@/lib/dataset";
import { OrderTicketPanel, type PlacedOrder, type TicketPreset } from "./order-ticket";
import { ConvertCashModal } from "./convert-cash";
import { setKyc, useKyc, type Kyc } from "@/lib/kyc";
import { NotificationsPanel, useUnreadCount } from "./notifications";
import { WatchlistRail } from "./watchlist-rail";
import { Activity, Eye, Feather, Flower2, Gauge, Gem, Globe, House, LayoutGrid, MoonStar, PanelsTopLeft, PencilLine, type LucideIcon } from "lucide-react";

import { DepositModal, SignOutModal, W8benModal, WithdrawModal } from "./dialogs";
import { initialPlans, type Plan } from "./plans";
import { href as mhref, universe } from "@/lib/markets";
import { ReviewOrderPanel, useCopilotEngine, type Copilot } from "./copilot";
import { funds, isFund } from "@/lib/funds";

/**
 * The starter app shell, as in the Figma screens: the 260 px sidebar (collapsed by default under 1280 px; mobile nav under
 * 768 px), ⌘K search, the order ticket, Ask Viola and toasts. Each page renders its own header (<PageHeader>),
 * tabs and right rail, like its Figma frame. Dark mode: the moon button in the sidebar's user row, ⌘K → "Dark mode", or ?theme=dark in the URL.
 */

type Ctx = {
  openTicket: (p?: TicketPreset) => void;
  /** The order ticket panel, when open. The Dashboard renders it in its rail's place; other pages get it from the shell. */
  ticket: React.ReactNode | null;
  dark: boolean;
  mobile: boolean;
  /** Cash by currency; "Convert All to EUR" moves the USD into EUR for the rest of the session. */
  cash: { eur: number; usd: number; converted: boolean };
  openConvert: () => void;
  plans: Plan[];
  setPlans: React.Dispatch<React.SetStateAction<Plan[]>>;
  /** Opens Ask Viola, optionally asking a question straight away. */
  ask: (question?: string) => void;
  /** W-8BEN: signed in this session or not (changes US withholding from 30% to 15%). */
  w8ben: boolean;
  openW8ben: () => void;
  signW8ben: () => void;
  /** Two-step sign-in (Settings › Security). Off in the dataset; turning it on finishes a Profile setup step. */
  twoStep: boolean;
  setTwoStep: (on: boolean) => void;
  openDeposit: () => void;
  openWithdraw: () => void;
  /** Favorites watchlist (Dashboard › Watchlist); the star on a fund page adds or removes it. */
  favorites: string[];
  toggleFavorite: (ticker: string) => void;
  /** Ask Viola's conversation and AI state, shared by the side panel and the full page (/assistant). */
  copilot: Copilot;
  /** Opens (true) or closes the Ask Viola side panel. */
  setChat: (open: boolean) => void;
  /** Price alerts (Markets › Alerts); every "Create price alert" adds here. */
  alerts: Alert[];
  setAlerts: React.Dispatch<React.SetStateAction<Alert[]>>;
  /** Watchlists (Markets › Watchlists). The first is Favorites, shown on the Dashboard. */
  lists: Watchlist[];
  setLists: React.Dispatch<React.SetStateAction<Watchlist[]>>;
  /** Dashboard watchlist rail shown (true) or hidden; remembered in localStorage "viola-rail". */
  rail: boolean;
  setRail: (on: boolean) => void;
  /** Phones: the watchlist (same as the desktop rail) as a full-screen panel with a close button. */
  openWatchlist: () => void;
  toggleRail: () => void;
  railFront: boolean;
  /** Demo states (kit review): slow loading, connection lost, card failed / stale data. */
  demo: Demo;
  setDemo: (patch: Partial<Demo>) => void;
  /** Orders placed in this session (ORD-1064 onwards), shared by the ticket panel, Trade and Orders. */
  placed: PlacedOrder[];
  onPlaced: (o: PlacedOrder) => void;
  updatePlaced: (id: string, patch: Partial<PlacedOrder>) => void;
};
export type Alert = (typeof d.alerts)[number];
export type Watchlist = { id: string; name: string; tickers: string[] };
const StarterContext = React.createContext<Ctx>({ openTicket: () => {}, ticket: null, dark: false, mobile: false, cash: { eur: 0, usd: 0, converted: false }, openConvert: () => {}, plans: [], setPlans: () => {}, ask: () => {}, w8ben: false, openW8ben: () => {}, signW8ben: () => {}, twoStep: false, setTwoStep: () => {}, openDeposit: () => {}, openWithdraw: () => {}, favorites: [], toggleFavorite: () => {}, copilot: null as unknown as Copilot, setChat: () => {}, alerts: [], setAlerts: () => {}, lists: [], setLists: () => {}, rail: true, setRail: () => {}, openWatchlist: () => {}, toggleRail: () => {}, railFront: false, placed: [], onPlaced: () => {}, updatePlaced: () => {}, demo: { slow: false, offline: false, cardError: false, stale: false }, setDemo: () => {} });
export type Demo = { slow: boolean; offline: boolean; cardError: boolean; stale: boolean };
export const useStarter = () => React.useContext(StarterContext);

// The Figma sidebar: Portfolio, Markets, Trade, Transfers, Documents, Settings. Trade opens the order ticket.
const NAV: (SidebarItem & { href?: string })[] = [
  { value: "dashboard", label: "Portfolio", icon: PieChart, href: "/dashboard" },
  { value: "markets", label: "Markets", icon: ChartNoAxesColumn, href: "/markets" },
  { value: "trade", label: "Trade", icon: TrendingUp, href: "/trade" },
  { value: "transfers", label: "Transfers", icon: ArrowLeftRight, href: "/transfers" },
  { value: "documents", label: "Documents", icon: FileText, href: "/documents" },
  { value: "settings", label: "Settings", icon: Settings, href: "/settings" },
];

/** The phone menu (Figma 📱 Mobile › Menu open, 2349:795): values are routes. */
const MOBILE_NAV = [
  { value: "/dashboard", label: "Portfolio", icon: PieChart, children: [{ value: "/dashboard", label: "Dashboard" }, { value: "/dashboard/performance", label: "Performance" }, { value: "/dashboard/balances", label: "Balances" }, { value: "/dashboard/income", label: "Income" }, { value: "/dashboard/recurring", label: "Recurring" }, { value: "/dashboard/news", label: "Portfolio News" }, { value: "/dashboard/insights", label: "Insights" }] },
  { value: "/markets", label: "Markets", icon: ChartNoAxesColumn, children: [{ value: "/markets", label: "Overview" }, { value: "/markets/movers", label: "Movers" }, { value: "/markets/screener", label: "Screener" }, { value: "/markets/watchlists", label: "Watchlists" }, { value: "/markets/alerts", label: "Price alerts" }] },
  { value: "/trade", label: "Trade", icon: TrendingUp },
  { value: "/transfers", label: "Transfers", icon: ArrowLeftRight, children: [{ value: "/transfers", label: "Overview" }, { value: "/transfers/deposit", label: "Deposit" }, { value: "/transfers/withdraw", label: "Withdraw" }, { value: "/transfers/history", label: "History" }] },
  { value: "/documents", label: "Documents", icon: FileText, children: [{ value: "/documents", label: "Statements" }, { value: "/documents/transactions", label: "Transactions" }, { value: "/documents/tax", label: "Tax documents" }, { value: "/documents/agreements", label: "Agreements" }] },
  { value: "/assistant", label: "Ask Viola", icon: Sparkle },
  { value: "/notifications", label: "Notifications", icon: Bell },
];
const MOBILE_SECONDARY = [{ value: "/settings", label: "Settings", icon: Settings }];
/** The menu entry for a path: the longest route that the path starts with. */
const mobileCurrent = (path: string) => {
  const all = [...MOBILE_NAV.flatMap((n) => [n.value, ...(n.children ?? []).map((c) => c.value)]), ...MOBILE_SECONDARY.map((n) => n.value)];
  if (path.startsWith("/fund/")) return d.holdings.some((h) => path.startsWith(`/fund/${h.ticker}`)) ? "/dashboard/balances" : "/markets";
  return all.filter((v) => path === v || path.startsWith(`${v}/`)).sort((a, b) => b.length - a.length)[0] ?? "/dashboard";
};

function useMedia(q: string) {
  const [m, setM] = React.useState(false);
  React.useEffect(() => { const mq = window.matchMedia(q); const f = () => setM(mq.matches); f(); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, [q]);
  return m;
}

/**
 * Wraps the shell with the account variant (Funded · New customer · Cash only — Figma 🖥️ States › Empty portfolio).
 * The server renders the funded account; on the client the saved variant (or ?state=new|cash) switches the dataset
 * in place and the whole shell remounts with it, so every screen and every piece of shell state starts from the
 * same data. Switching from the demo menu saves the choice and reloads.
 */
export function StarterShell({ children }: { children: React.ReactNode }) {
  const [v, setV] = React.useState<Variant>("funded");
  React.useEffect(() => {
    let next: Variant = "funded";
    try { const q = new URLSearchParams(window.location.search).get("state"); const s = q ?? localStorage.getItem("viola-variant"); if (s === "new" || s === "cash") next = s; if (q) localStorage.setItem("viola-variant", q === "new" || q === "cash" ? q : "funded"); } catch {}
    applyVariant(next); setV(next);
    document.documentElement.dataset.variantReady = "";
  }, []);
  return <Shell key={v} variant={v}>{children}</Shell>;
}

function Shell({ children, variant }: { children: React.ReactNode; variant: Variant }) {
  const router = useRouter();
  const path = usePathname();
  // a fund page sits under Portfolio when you hold it, under Markets when you don't
  const current = path.startsWith("/fund/") ? (d.holdings.some((h) => path.startsWith(`/fund/${h.ticker}`)) ? "dashboard" : "markets") : NAV.find((n) => n.href && path.startsWith(n.href))?.value ?? "dashboard";
  const mobile = useMedia("(max-width: 767px)");
  const narrow = useMedia("(max-width: 1279px)");
  const [dark, setDark] = React.useState(false);
  // Under 1280 px the sidebar is collapsed by default (expanding it there lasts until you leave that width);
  // on wider screens your choice is remembered in this browser.
  const [collapsedPref, setCollapsedPref] = React.useState<boolean | null>(null);
  const [narrowOpen, setNarrowOpen] = React.useState(false);
  React.useEffect(() => { if (!narrow) setNarrowOpen(false); }, [narrow]);
  const collapsed = narrow ? !narrowOpen : (collapsedPref ?? false);
  const setCollapsed = React.useCallback((c: boolean) => {
    if (narrow) { setNarrowOpen(!c); return; }
    setCollapsedPref(c); try { localStorage.setItem("viola-sidebar", c ? "collapsed" : "expanded"); } catch {}
  }, [narrow]);
  const [menu, setMenu] = React.useState(false);
  const [ticket, setTicket] = React.useState<{ open: boolean; preset: TicketPreset }>({ open: false, preset: {} });
  const [chat, setChat] = React.useState(false);
  /** The watchlist rail brought in front of an open side panel (Watchlist button). body[data-rail-front] mirrors it. */
  const [railFront, setRailFront] = React.useState(false);
  const [watchOpen, setWatchOpen] = React.useState(false);
  React.useEffect(() => { if (railFront) document.body.dataset.railFront = ""; else delete document.body.dataset.railFront; }, [railFront]);
  const copilot = useCopilotEngine(path);
  const messages = copilot.messages;
  const fullPage = path.startsWith("/assistant");
  const onDocs = path.startsWith("/documents");
  // body[data-side-panel] is set while the side slot holds a panel; the watchlist rail, the Ask Viola launcher and the
  // fund pages' right column hide on it. (An attribute rather than CSS :has(), which some browsers don't re-check
  // when the panel closes — that left the Dashboard without its watchlist.)
  React.useEffect(() => {
    const slot = document.getElementById("viola-side-slot"); if (!slot) return;
    const sync = (recs?: MutationRecord[]) => {
      if (slot.childElementCount) document.body.dataset.sidePanel = ""; else delete document.body.dataset.sidePanel;
      // a panel that opens after the watchlist was brought to the front takes the front again
      if (recs?.some((r) => r.addedNodes.length)) setRailFront(false);
    };
    sync();
    const mo = new MutationObserver(sync); mo.observe(slot, { childList: true });
    return () => { mo.disconnect(); delete document.body.dataset.sidePanel; };
  }, []);
  // The full-page copilot replaces the side panel
  React.useEffect(() => { if (fullPage) setChat(false); }, [fullPage]);
  const [search, setSearch] = React.useState(false);
  const [convert, setConvert] = React.useState(false);
  const [converted, setConverted] = React.useState(false);
  const [plans, setPlans] = React.useState<Plan[]>(initialPlans);
  const cash = converted ? { eur: d.portfolio.cash.total, usd: 0, converted } : { eur: d.portfolio.cash.eur, usd: d.portfolio.cash.usd, converted };
  const openConvert = React.useCallback(() => setConvert(true), []);
  const [w8ben, setW8ben] = React.useState(false);
  const [twoStep, setTwoStep] = React.useState(false);
  const [demo, setDemoState] = React.useState<Demo>({ slow: false, offline: false, cardError: false, stale: false });
  const setDemo = React.useCallback((patch: Partial<Demo>) => setDemoState((x) => ({ ...x, ...patch })), []);
  const [expired, setExpired] = React.useState(false);
  // Slow loading: every page change shows the page's skeleton first (Figma States › Skeleton).
  const [loading, setLoading] = React.useState(false);
  React.useEffect(() => { if (!demo.slow) return; setLoading(true); const t = setTimeout(() => setLoading(false), 1500); return () => clearTimeout(t); }, [path, demo.slow]);
  // Banners above the page: measure them so full-height pages shrink by exactly that much (globals.css).
  const banners = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = banners.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const h = el.offsetHeight;
      if (h) { document.body.dataset.banner = ""; document.body.style.setProperty("--banner-h", `${h}px`); }
      else { delete document.body.dataset.banner; document.body.style.removeProperty("--banner-h"); }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [dialog, setDialog] = React.useState<"w8ben" | "deposit" | "withdraw" | "signout" | null>(null);
  const [signedOut, setSignedOut] = React.useState(false);
  const pendingTransfers = d.ledger.entries.filter((e) => e.status === "pending").length;
  const unread = useUnreadCount(w8ben);
  // Until the account is approved, trading and withdrawals stay locked (Figma › KYC pending — Status).
  const kyc = useKyc();
  const blocked = React.useCallback((what: string) => {
    if (kyc === "verified") return false;
    toast({ tone: "warning", title: kyc === "rejected" ? `${what} aren’t available` : `${what} unlock after approval`, description: kyc === "rejected" ? "We couldn’t open your account. Your deposit is on its way back." : "We’re still verifying your account, usually within 1 business day.", action: { label: "View status", onClick: () => router.push("/settings/verification") } });
    return true;
  }, [kyc, router]);
  const openW8ben = React.useCallback(() => setDialog("w8ben"), []);
  // one side panel at a time: Deposit / Withdraw replace an open order ticket (and the other way round)
  const openDeposit = React.useCallback(() => { if (kyc === "rejected") { blocked("Deposits"); return; } setTicket((t) => ({ ...t, open: false })); setDialog("deposit"); }, [kyc, blocked]);
  const openWithdraw = React.useCallback(() => { if (blocked("Withdrawals")) return; setTicket((t) => ({ ...t, open: false })); setDialog("withdraw"); }, [blocked]);
  const [alerts, setAlerts] = React.useState<Alert[]>(() => [...d.alerts]);
  const [lists, setLists] = React.useState<Watchlist[]>(() => [
    { id: "fav", name: "Favorites", tickers: d.markets.filter((m) => m.kind === "stock").map((m) => m.ticker) },
    { id: "etf", name: "ETFs", tickers: ["VWCE", "CSPX"] },
    { id: "div", name: "Dividend ideas", tickers: [] },
  ]);
  const favorites = lists[0].tickers;
  const [rail, setRailState] = React.useState(true);
  // Portfolio always opens with the watchlist showing: closing it lasts until you leave Portfolio (not saved).
  const railPath = usePathname();
  const wasPortfolio = React.useRef(false);
  React.useEffect(() => { const on = railPath.startsWith("/dashboard"); if (on && !wasPortfolio.current) setRailState(true); wasPortfolio.current = on; }, [railPath]);
  const setRail = React.useCallback((on: boolean) => { setRailState(on); if (!on) setRailFront(false); }, []);
  const setFavorites = React.useCallback((f: (x: string[]) => string[]) => setLists((ls) => ls.map((l, i) => (i === 0 ? { ...l, tickers: f(l.tickers) } : l))), []);
  const toggleFavorite = React.useCallback((t: string) => {
    const had = favorites.includes(t);
    setFavorites((f) => (had ? f.filter((x) => x !== t) : [...f, t]));
    toast({ tone: had ? "info" : "success", title: had ? `${t} removed from Favorites` : `${t} added to Favorites`, description: had ? undefined : "It's on your Dashboard watchlist.",
      action: { label: "Undo", onClick: () => setFavorites((f) => (had ? [...f, t] : f.filter((x) => x !== t))) } });
  }, [favorites]);
  useCommandPaletteShortcut(setSearch);

  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("theme");
    if (q) { setDark(q === "dark"); return; }
    try { setDark(localStorage.getItem("viola-theme") === "dark"); } catch {}
  }, []);
  React.useEffect(() => {
    try { const v = localStorage.getItem("viola-sidebar"); if (v) setCollapsedPref(v === "collapsed"); } catch {}
  }, []);
  // ⌘B / Ctrl+B toggles the sidebar (not while typing)
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b" && !t.closest("input, textarea, [contenteditable]")) { e.preventDefault(); setCollapsed(!collapsed); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed, setCollapsed]);
  // Dark mode lives on <html> too, so the page background, portals and newly mounted
  // elements all read the dark tokens from their first frame (no light flash on navigation).
  React.useLayoutEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("dark", dark);
    el.style.colorScheme = dark ? "dark" : "light";
  }, [dark]);
  const toggleTheme = () => setDark((v) => { try { localStorage.setItem("viola-theme", v ? "light" : "dark"); } catch {} return !v; });
  const openTicket = React.useCallback((p: TicketPreset = {}) => { if (blocked("Buying and selling")) return; setDialog((x) => (x === "deposit" || x === "withdraw" ? null : x)); setTicket({ open: true, preset: { ...p } }); }, [blocked]);
  const [placed, setPlaced] = React.useState<PlacedOrder[]>([]);
  // Ask Viola starts at the order ticket's 420 px; drag its left edge (or use the arrow keys on it) for 360–720 px, remembered
  const [chatW, setChatW] = React.useState(420);
  React.useEffect(() => { try { const v = Number(localStorage.getItem("viola-chat-width")); if (v) setChatW(v); } catch {} }, []);
  const setChatWidth = React.useCallback((w: number) => { const v = Math.round(Math.min(720, Math.max(360, w))); setChatW(v); try { localStorage.setItem("viola-chat-width", String(v)); } catch {} }, []);
  const closeTicket = React.useCallback(() => setTicket((t) => ({ ...t, open: false })), []);
  /** Watchlist button: shows the rail, or brings it in front of an open side panel (the shell's own panels close;
   *  a page's panel stays behind it), or hides it when it's already in front. */
  const toggleRail = React.useCallback(() => {
    const panel = document.body.dataset.sidePanel !== undefined;
    const front = () => { setDialog(null); closeTicket(); setChat(false); setRailFront(true); };
    if (!rail) { setRail(true); if (panel) front(); }
    else if (panel && !railFront) front();
    else setRail(false);
  }, [rail, railFront, setRail, closeTicket]);
  const onPlaced = React.useCallback((o: PlacedOrder) => setPlaced((x) => [...x, o]), []);
  const updatePlaced = React.useCallback((id: string, patch: Partial<PlacedOrder>) => setPlaced((x) => x.map((o) => (o.id === id ? { ...o, ...patch } : o))), []);
  const ticketPanel = ticket.open ? <OrderTicketPanel preset={ticket.preset} onClose={closeTicket} placed={placed} onPlaced={onPlaced} /> : null;

  const go = (v: string) => { const n = NAV.find((x) => x.value === v)!; if (n.href) router.push(n.href); else openTicket(); };
  const send = copilot.send;
  const ask = (q?: string) => { setChat(true); if (q) send(q); };

  // Signing out (sidebar, session expired) leaves the app for the sign-in screen.
  React.useEffect(() => { if (signedOut) router.replace("/sign-in"); }, [signedOut, router]);
  if (signedOut) return null;

  return (
    <StarterContext.Provider value={{ openTicket, ticket: ticketPanel, dark, mobile, cash, openConvert, plans, setPlans, ask, w8ben, openW8ben, signW8ben: () => setW8ben(true), twoStep, setTwoStep, openDeposit, openWithdraw, favorites, toggleFavorite, copilot, setChat, alerts, setAlerts, lists, setLists, rail, setRail, openWatchlist: () => setWatchOpen(true), toggleRail, railFront, placed, onPlaced, updatePlaced, demo, setDemo }}>
      <div className={cn(dark && "dark", "flex min-h-dvh overflow-x-clip text-text-primary", mobile ? "bg-bg-surface" : "bg-bg-page")}>
        {!mobile && (
          <div className="sticky top-0 h-dvh shrink-0">
            <Sidebar className="h-full" items={NAV} value={current} onValueChange={go} collapsed={collapsed} onCollapsedChange={setCollapsed} onSearch={() => setSearch(true)}
              account={{ id: `${d.account.id} · Cash`, total: eur(d.portfolio.total), change: kyc === "rejected" ? "Refund on the way" : variant === "new" ? "No money added yet" : variant === "cash" ? "Cash · not invested yet" : `${pct(d.portfolio.day.pct)} today`, changeTone: variant === "funded" && kyc !== "rejected" ? "positive" : "neutral" }}
              user={{ ...d.account.customer }}
              theme={{ dark, onToggle: toggleTheme }}
              onSignOut={() => setDialog("signout")}
              stylesTrailing={<DemoStateMenu compact={collapsed ? "icon" : "row"} variant={variant} demo={demo} setDemo={setDemo} onExpire={() => setExpired(true)} />} />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {mobile && (
            <div className="sticky top-0 z-30">
              <MobileNav className="w-full" items={MOBILE_NAV.map((n) => (n.value === "/transfers" ? { ...n, badge: pendingTransfers || undefined } : n.value === "/notifications" ? { ...n, badge: unread || undefined } : n))} secondary={MOBILE_SECONDARY} value={mobileCurrent(path)}
                onValueChange={(v) => (v.startsWith("mailto:") ? (window.location.href = v) : router.push(v))} open={menu} onOpenChange={setMenu} onSearch={() => router.push("/search")}
                footer={<div className="flex flex-col gap-3">{<div className="flex items-center gap-3 rounded-lg border border-border-default p-3"><Avatar size="lg" initials={d.account.customer.initials} /><div className="flex min-w-0 flex-col"><span className="text-body-strong">{d.account.customer.name}</span><span className="truncate text-caption-medium text-text-muted">{d.account.customer.email}</span></div><Button className="ml-auto" variant="ghost" size="sm" icon={dark ? Sun : Moon} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme} /><Button variant="ghost" size="sm" icon={LogOut} aria-label="Sign out" onClick={() => { setMenu(false); setDialog("signout"); }} /></div>}
                </div>} />
            </div>
          )}
          <main className="relative flex min-w-0 flex-1 flex-col">
            <div ref={banners} className="shrink-0">
              {demo.offline && <ConnectionBanner onRetry={() => setDemo({ offline: false })} />}
              {kyc !== "verified" && (path === "/dashboard" || path.startsWith("/trade")) && <KycBanner state={kyc} trade={path.startsWith("/trade")} />}
            </div>
            <div className="relative flex min-h-0 min-w-0 flex-1">{loading ? <RouteSkeleton path={path} /> : children}</div>
          </main>
        </div>
        {mobile && watchOpen && (
          <div role="dialog" aria-modal="true" aria-label="Watchlist" className="fixed inset-0 z-50 flex flex-col bg-bg-surface">
            <WatchlistRail overlay onClose={() => setWatchOpen(false)} />
          </div>
        )}
        {/* Side panels (order ticket, Sheet) sit here, next to the page: from 1024 px they push the content over;
            below that they float over the right edge. No backdrop, no blur. On the Dashboard they replace the watchlist rail. */}
        <div id="viola-side-slot" className="[body[data-rail-front]_&]:hidden [&>*:not(:last-child)]:hidden fixed inset-y-0 right-0 z-40 flex max-w-full shadow-floating empty:hidden lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:shrink-0 lg:shadow-none">
          {ticketPanel && <div className="h-full w-[420px] max-w-full border-l border-border-default">{ticketPanel}</div>}
          {chat && (
            <div className="relative h-full max-w-full" style={{ width: chatW }}>
              <ResizeHandle width={chatW} onWidth={setChatWidth} />
              <ChatPanel className="w-full" name={d.account.customer.name.split(" ")[0]} messages={messages} onSend={send} onClose={() => setChat(false)}
                onExpand={() => { setChat(false); router.push("/assistant"); }} unavailable={copilot.unavailable}
                intro={onDocs ? "Ask about your statements and documents. I quote the lines I use, and don't give tax advice." : undefined}
                menu={[
                  { label: "New chat", icon: SquarePen, onSelect: copilot.reset },
                  { label: "Copy conversation", icon: Copy, onSelect: () => {
                    if (!messages.length) return toast({ title: "Nothing to copy yet", description: "Ask Viola something first." });
                    const t = messages.map((m) => `${m.role === "user" ? "You" : "Viola AI"}: ${m.role === "user" ? m.text : m.plain ?? (typeof m.text === "string" ? m.text : "")}`).join("\n\n");
                    navigator.clipboard?.writeText(t).then(() => toast({ title: "Conversation copied", description: `${messages.length} messages, ready to paste.` }), () => {});
                  } },
                  { label: "Reset width", icon: MoveHorizontal, onSelect: () => setChatWidth(420) },
                  "separator",
                  // Kit demo: shows the "Copilot unavailable" state (Figma Document Q&A — Copilot unavailable)
                  copilot.unavailable
                    ? { label: "Back online", icon: Wifi, onSelect: () => copilot.retry() }
                    : { label: "Preview unavailable state", icon: WifiOff, onSelect: copilot.goOffline },
                ]}
                suggestions={onDocs ? ["How much did I pay in fees in June?", "Why did my cash fall this period?", "Explain the trades on my statement"]
                  : ["How has my portfolio performed this year?", "Am I too concentrated in one position?", "What's my available cash to invest?"]} />
            </div>
          )}
        </div>
        <ReviewOrderPanel />
        {chat || fullPage || mobile ? null : (
          <div className="fixed bottom-6 right-6 z-30 [body[data-side-panel]_&]:hidden"><ChatLauncher onClick={() => setChat(true)} /></div>
        )}
        {/* Kit-only demo states, kept out of the product UI: a small pill at the bottom centre */}
        {mobile && !menu && <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 [body[data-side-panel]_&]:hidden"><DemoStateMenu variant={variant} demo={demo} setDemo={setDemo} onExpire={() => setExpired(true)} /></div>}
        <NotificationsPanel />
        <DepositModal open={dialog === "deposit"} onOpenChange={(o) => setDialog(o ? "deposit" : null)} />
        <WithdrawModal open={dialog === "withdraw"} onOpenChange={(o) => setDialog(o ? "withdraw" : null)} />
        <W8benModal open={dialog === "w8ben"} onOpenChange={(o) => setDialog(o ? "w8ben" : null)} onSigned={() => setW8ben(true)} />
        <SignOutModal open={dialog === "signout"} onOpenChange={(o) => setDialog(o ? "signout" : null)} onSignOut={() => setSignedOut(true)} />
        <ConvertCashModal open={convert} onOpenChange={setConvert} onConvert={() => setConverted(true)} />
        <CommandPalette open={search} onOpenChange={setSearch} onSeeAll={(q) => router.push(`/search?q=${encodeURIComponent(q)}`)} onAsk={(q) => ask(q)} groups={[
          { label: "Instruments", items: [
            ...universe.map((i) => { const h = d.holdings.find((x) => x.ticker === i.ticker); return { id: i.ticker, title: `${i.ticker} · ${i.name}`, meta: `${i.exchange} · ${eur(i.price)} · ${pct(i.dayPct)}${h ? ` · You hold ${h.shares}` : ""}`, icon: LineChart, onSelect: () => router.push(mhref(i.ticker)) }; }),
            ...d.markets.filter((m) => m.kind === "crypto").map((m) => ({ id: m.ticker, title: `${m.ticker} · ${m.name}`, meta: `Crypto · ${eur(m.price)} · ${pct(m.dayPct)}`, icon: LineChart, onSelect: () => openTicket({ ticker: m.ticker }) }))] },
          { label: "Pages", items: NAV.filter((n) => n.href).map((n) => ({ id: n.value, title: n.label, icon: n.icon, onSelect: () => go(n.value) })) },
          { label: "Actions", items: [{ id: "trade", title: "Place a trade", icon: TrendingUp, onSelect: () => openTicket() }, { id: "ask", title: "Ask Viola", icon: Sparkle, onSelect: () => setChat(true) }, { id: "theme", title: dark ? "Light mode" : "Dark mode", icon: dark ? Sun : Moon, onSelect: toggleTheme }, { id: "sidebar", title: collapsed ? "Expand sidebar" : "Collapse sidebar", icon: collapsed ? PanelLeftOpen : PanelLeftClose, onSelect: () => setCollapsed(!collapsed) }] },
        ]} />
        <SessionExpiredModal open={expired} ticket={path.startsWith("/trade") || ticket.open} onSignIn={() => { setExpired(false); toast({ tone: "success", title: "Signed in again", description: "You're back where you left off." }); }} onSignOut={() => { setExpired(false); setSignedOut(true); }} />
        <Toaster />
      </div>
    </StarterContext.Provider>
  );
}

/** Demo states (kit review): switch the account variant. Saved, then the page reloads so every screen starts clean. */
const VARIANT_LABEL: Record<Variant, string> = { funded: "Funded account", new: "New customer", cash: "Cash only" };
export function setDemoVariant(v: Variant) { try { localStorage.setItem("viola-variant", v); } catch {} const u = new URL(window.location.href); u.searchParams.delete("state"); window.location.replace(u.toString()); }
const KYC_LABEL: Record<Kyc, string> = { verified: "Verification: approved", pending: "Verification: in review", info: "Verification: action needed", rejected: "Verification: not approved" };

function DemoStateMenu({ variant, demo, setDemo, onExpire, compact }: { variant: Variant; demo: Demo; setDemo: (p: Partial<Demo>) => void; onExpire: () => void; /** Sidebar versions: "row" = full-width dashed button under the styles, "icon" = collapsed sidebar. */ compact?: "row" | "icon" }) {
  const router = useRouter();
  const kyc = useKyc();
  return (
    <Menu width={264} align="start" block={compact === "row"} trigger={(t) => compact ? (
      <button type="button" aria-label={`Demo states (kit only): ${VARIANT_LABEL[variant]}`} title="Demo states — part of the kit, not the product" {...t}
        className={cn("inline-flex shrink-0 cursor-pointer items-center rounded-md border border-dashed border-border-control text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary", compact === "icon" ? "size-[28px] justify-center" : "h-8 w-full gap-2 px-2 text-caption-medium")}>
        <FlaskConical size={16} aria-hidden />{compact === "row" && <><span className="flex-1 text-left">Demo states</span><span className="text-text-muted">{VARIANT_LABEL[variant]}</span></>}
      </button>
    ) : <button type="button" aria-label={`Demo states (kit only): ${VARIANT_LABEL[variant]}`} title="Demo states — part of the kit, not the product" className="inline-flex h-[28px] cursor-pointer items-center gap-[6px] rounded-full border border-border-default bg-bg-surface px-3 text-caption-medium text-text-secondary shadow-floating outline-none hover:bg-bg-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-accent-primary" {...t}><FlaskConical size={12} aria-hidden />Demo</button>}
      items={[
        ...(Object.keys(VARIANT_LABEL) as Variant[]).map((v) => ({ label: VARIANT_LABEL[v], meta: v === "funded" ? "€48,203.11" : v === "cash" ? "€1,000.00" : "€0.00", checked: v === variant, onSelect: () => v !== variant && setDemoVariant(v) })),
        "separator",
        ...(Object.keys(KYC_LABEL) as Kyc[]).map((k) => ({ label: KYC_LABEL[k], checked: k === kyc, onSelect: () => { setKyc(k); router.push("/dashboard"); } })),
        "separator",
        { label: "Slow loading (skeletons)", icon: Loader, checked: demo.slow, onSelect: () => { setDemo({ slow: !demo.slow }); if (!demo.slow) toast({ title: "Slow loading on", description: "Each page shows its skeleton for 1.5 s." }); } },
        { label: "Connection lost", icon: WifiOff, checked: demo.offline, onSelect: () => setDemo({ offline: !demo.offline }) },
        { label: "Total balance failed to load", icon: CircleAlert, checked: demo.cardError, onSelect: () => { setDemo({ cardError: !demo.cardError, stale: false }); router.push("/dashboard"); } },
        { label: "Stale data, refreshing", icon: RefreshCw, checked: demo.stale, onSelect: () => { setDemo({ stale: !demo.stale, cardError: false }); router.push("/dashboard"); } },
        { label: "Session expired", icon: LockKeyhole, onSelect: onExpire },
        "separator",
        { label: "Page not found (404)", icon: MapPinOff, onSelect: () => router.push("/this-page-moved") },
      ]} />
  );
}

/** A vertical drag handle on a side panel's left edge: drag to resize, ← / → by 20 px, Home / End for the limits. */
function ResizeHandle({ width, onWidth }: { width: number; onWidth: (w: number) => void }) {
  const start = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const x0 = e.clientX, w0 = width;
    const move = (ev: PointerEvent) => onWidth(w0 + (x0 - ev.clientX));
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); document.body.style.cursor = ""; document.body.style.userSelect = ""; };
    document.body.style.cursor = "col-resize"; document.body.style.userSelect = "none";
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  };
  return (
    <div role="separator" aria-orientation="vertical" aria-label="Resize Ask Viola" aria-valuemin={360} aria-valuemax={720} aria-valuenow={width} tabIndex={0}
      onPointerDown={start} onDoubleClick={() => onWidth(420)}
      onKeyDown={(e) => { const k = e.key; if (k === "ArrowLeft") onWidth(width + 20); else if (k === "ArrowRight") onWidth(width - 20); else if (k === "Home") onWidth(720); else if (k === "End") onWidth(360); else return; e.preventDefault(); }}
      className="group absolute inset-y-0 -left-1 z-10 hidden w-2 cursor-col-resize outline-none lg:block">
      <span className="absolute inset-y-0 left-1 w-px bg-transparent transition-colors group-hover:bg-accent-primary group-focus-visible:bg-accent-primary group-active:bg-accent-primary" />
    </div>
  );
}
