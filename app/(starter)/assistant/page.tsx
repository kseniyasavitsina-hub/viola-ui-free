"use client";

import { MobileCopilot } from "@/starter/mobile/account";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, BookOpen, Copy, Eye, FileText, Landmark, LayoutGrid, MessageSquare, Minimize2, MoreHorizontal, Paperclip, Pin, Plus, Search, ThumbsDown, ThumbsUp, TrendingUp, X } from "lucide-react";
import { AIIcon, type ChatMessage } from "@/components/viola/ai";
import { Button } from "@/components/viola/button";
import { Menu } from "@/components/viola/menu";
import { ScrollArea } from "@/components/viola/scroll-area";
import { toast } from "@/components/viola/toast";
import { cn } from "@/lib/cn";
import { dataset as d, eur } from "@/lib/dataset";
import { useStarter } from "@/starter/shell";

/**
 * Ask Viola, full page — Figma 🖥️ AI Copilot › Full-page copilot — Conversation (2562:1493) and — Empty state (2562:1975).
 * Same conversation as the side panel. Chat history on the left (a chat re-asks its question), the thread in the
 * middle, and the sources behind an answer on the right.
 */
type Chat = { title: string; q: string; pinned?: boolean; group: "Today" | "This week" | "Earlier" };
const CHATS: Chat[] = [
  { title: "Raise €800 from VWCE", q: "Sell part of VWCE to raise €800 in cash", pinned: true, group: "Today" },
  { title: "W-8BEN and US dividends", q: "What does the W-8BEN change?", pinned: true, group: "Earlier" },
  { title: "Weekly performance vs S&P 500", q: "How did my portfolio do this week compared with the S&P 500?", group: "Today" },
  { title: "Sell part of VWCE to raise €800", q: "Sell part of VWCE to raise €800 in cash", group: "Today" },
  { title: "Explain my June statement", q: "Explain my June statement", group: "This week" },
  { title: "Why did my ASML order expire?", q: "Why did my ASML order expire?", group: "This week" },
  { title: "What does TER mean for CSPX?", q: "What does TER mean for CSPX?", group: "Earlier" },
  { title: "Set up a monthly plan", q: "Set up a monthly plan", group: "Earlier" },
];
const START: [string, React.ComponentType<{ size?: number; className?: string }>, string[]][] = [
  ["Portfolio", LayoutGrid, ["What's my largest position?", "How much cash is idle?"]],
  ["Markets", TrendingUp, ["What moved VWCE this week?", "Is XETRA open today?"]],
  ["Documents", FileText, ["Explain my June statement", "Find the fee on ORD-1047"]],
  ["Taxes", Landmark, ["What does the W-8BEN change?", "How are dividends taxed here?"]],
];

function AssistantDesktop() {
  const router = useRouter();
  const { copilot, setChat } = useStarter();
  const { messages } = copilot;
  const [search, setSearch] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [pins, setPins] = React.useState<string[]>(CHATS.filter((c) => c.pinned).map((c) => c.title));
  const [rated, setRated] = React.useState<Record<number, "up" | "down">>({});
  const fileRef = React.useRef<HTMLInputElement>(null);
  const endRef = React.useRef<HTMLDivElement>(null);
  const firstQ = messages.find((m) => m.role === "user")?.text as string | undefined;
  const current = CHATS.find((c) => c.q === firstQ);
  const title = current?.title ?? firstQ ?? "New chat";
  const last = [...messages].reverse().find((m) => m.role === "ai");
  const followups = last && last.role === "ai" ? last.followups : undefined;
  const srcIdx = copilot.sources;
  const src = srcIdx != null && messages[srcIdx]?.role === "ai" ? (messages[srcIdx] as Extract<ChatMessage, { role: "ai" }>).cites : undefined;

  React.useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages.length]);
  const send = (t: string) => { const v = t.trim(); if (v) { copilot.send(v); setDraft(""); } };
  const open = (c: Chat) => { copilot.reset(); copilot.send(c.q); };
  const copy = (m: ChatMessage) => navigator.clipboard?.writeText(m.role === "user" ? m.text : m.plain ?? (typeof m.text === "string" ? m.text : "")).then(() => toast({ title: "Answer copied" }), () => {});
  const visible = CHATS.filter((c) => !search || c.title.toLowerCase().includes(search.toLowerCase()));
  const groups: [string, Chat[]][] = [["Pinned", visible.filter((c) => pins.includes(c.title))], ...(["Today", "This week", "Earlier"] as const).map((g) => [g, visible.filter((c) => c.group === g && !pins.includes(c.title))] as [string, Chat[]])];

  return (
    <div className="flex min-w-0 flex-1 md:h-dvh">
      {/* history */}
      <aside aria-label="Chats" className="hidden w-[240px] shrink-0 flex-col gap-3 border-r border-border-default bg-bg-surface p-4 lg:flex">
        <div className="flex items-center gap-2 px-1 py-1"><AIIcon size={16} /><h1 className="text-title-card text-text-primary">Ask Viola</h1></div>
        <Button iconLeft={Plus} className="w-full" onClick={copilot.reset}>New chat</Button>
        <label className="flex h-8 items-center gap-2 rounded-md border border-border-default px-2 text-body-small-regular text-text-muted focus-within:outline-2 focus-within:outline-accent-primary">
          <Search size={14} aria-hidden /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats" aria-label="Search chats" className="min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-muted" />
        </label>
        <ScrollArea className="min-h-0 flex-1" viewportClassName="flex flex-col gap-4">
          {groups.filter(([, cs]) => cs.length).map(([g, cs]) => (
            <div key={g} className="flex flex-col gap-1">
              <span className="px-2 text-caption-strong uppercase text-text-muted">{g}</span>
              {cs.map((c) => (
                <button key={c.title} type="button" onClick={() => open(c)} className={cn("flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-left text-body-small-regular outline-none focus-visible:outline-2 focus-visible:outline-accent-primary", current?.title === c.title ? "bg-bg-hover text-text-primary" : "text-text-secondary hover:bg-bg-hover")}>
                  {g === "Pinned" ? <Pin size={14} className="shrink-0 text-icon-muted" aria-hidden /> : <MessageSquare size={14} className="shrink-0 text-icon-muted" aria-hidden />}
                  <span className="truncate">{c.title}</span>
                </button>
              ))}
            </div>
          ))}
          {!visible.length && <p className="px-2 text-caption-default text-text-muted">No chats match “{search}”.</p>}
        </ScrollArea>
      </aside>

      {/* thread */}
      <section aria-label="Conversation" className="flex min-w-0 flex-1 flex-col bg-bg-page">
        <header className="flex h-[60px] shrink-0 items-center gap-2 px-6">
          <h2 className="min-w-0 flex-1 truncate text-title-card text-text-primary">{messages.length ? title : ""}</h2>
          {messages.length > 0 && <>
            <Button variant="ghost" size="xs" icon={Pin} aria-label={pins.includes(title) ? "Unpin chat" : "Pin chat"} title={pins.includes(title) ? "Unpin" : "Pin"} onClick={() => setPins((p) => (p.includes(title) ? p.filter((x) => x !== title) : [...p, title]))} />
            <Menu width={220} trigger={(t) => <Button variant="ghost" size="xs" icon={MoreHorizontal} aria-label="More" {...t} />} items={[
              { label: "Copy conversation", icon: Copy, onSelect: () => navigator.clipboard?.writeText(messages.map((m) => `${m.role === "user" ? "You" : "Viola AI"}: ${m.role === "user" ? m.text : m.plain ?? (typeof m.text === "string" ? m.text : "")}`).join("\n\n")).then(() => toast({ title: "Conversation copied" }), () => {}) },
              { label: "Delete chat", icon: X, onSelect: () => { copilot.reset(); toast({ title: "Chat deleted" }); } },
            ]} />
          </>}
          <Button variant="ghost" size="xs" icon={Minimize2} aria-label="Open in the side panel" title="Side panel" onClick={() => { router.back(); setChat(true); }} />
          <Button variant="ghost" size="xs" icon={X} aria-label="Close Ask Viola" onClick={() => router.push("/dashboard")} />
        </header>

        <ScrollArea className="min-h-0 flex-1" viewportClassName="flex flex-col">
          <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-5 px-6 pb-6">
            {!messages.length ? (
              <div className="m-auto flex w-full flex-col items-center gap-3 py-[40px] text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-accent-primary-subtle"><AIIcon size={20} /></span>
                <h2 className="text-heading-page text-text-primary">What would you like to know?</h2>
                <p className="text-body-small-regular text-text-secondary">Answers use your portfolio, market data and your documents. Viola AI doesn&apos;t give investment or tax advice.</p>
                <div className="mt-4 grid w-full gap-3 @container sm:grid-cols-2 xl:grid-cols-4">
                  {START.map(([cat, Icon, qs]) => (
                    <div key={cat} className="flex flex-col gap-2 rounded-xl border border-border-default bg-bg-surface p-3 text-left">
                      <span className="inline-flex items-center gap-2 text-label-strong text-text-primary"><Icon size={14} className="text-icon-muted" />{cat}</span>
                      {qs.map((q) => (
                        <button key={q} type="button" onClick={() => send(q)} className="flex cursor-pointer items-start justify-between gap-2 rounded-md bg-bg-surface-subtle px-2 py-2 text-left text-body-small-regular text-text-primary outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-accent-primary">
                          {q}<ArrowUp size={12} className="mt-1 shrink-0 rotate-45 text-icon-muted" aria-hidden />
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : messages.map((m, i) => m.role === "user" ? (
              <div key={i} className="flex justify-end"><div className="max-w-[80%] rounded-xl bg-accent-primary px-4 py-[10px] text-body-small text-text-on-accent">{m.text}</div></div>
            ) : m.bare ? <div key={i} className="max-w-[420px]">{m.text}</div> : (
              <div key={i} className="flex flex-col gap-3">
                <span className="inline-flex items-center gap-[6px] text-caption-default text-text-muted"><AIIcon size={12} />Viola AI · {m.note ?? "AI-generated, not investment advice"}</span>
                {m.header}
                <div className="text-body-default text-text-primary">{m.text}</div>
                {m.attachment && <div className="flex max-w-[560px] flex-col gap-3">{m.attachment}</div>}
                {m.source && <p className="text-caption-default text-text-muted">Source: {m.source}</p>}
                <div className="flex flex-wrap items-center gap-1">
                  <Button variant="ghost" size="xs" icon={Copy} aria-label="Copy answer" onClick={() => copy(m)} />
                  <Button variant="ghost" size="xs" icon={ThumbsUp} aria-label="Good answer" aria-pressed={rated[i] === "up"} className={cn(rated[i] === "up" && "text-accent-primary")} onClick={() => { setRated((r) => ({ ...r, [i]: "up" })); toast({ title: "Thanks for the feedback" }); }} />
                  <Button variant="ghost" size="xs" icon={ThumbsDown} aria-label="Bad answer" aria-pressed={rated[i] === "down"} className={cn(rated[i] === "down" && "text-accent-primary")} onClick={() => { setRated((r) => ({ ...r, [i]: "down" })); toast({ title: "Thanks — we'll use this to improve answers" }); }} />
                  {m.cites && <button type="button" onClick={() => copilot.setSources(srcIdx === i ? null : i)} className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-sm text-label-strong text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary"><BookOpen size={14} aria-hidden />{m.cites.length} sources</button>}
                  {m.actions?.map((a) => <button key={a.label} type="button" onClick={a.onClick} className="ml-2 rounded-sm text-label-strong text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">{a.label}</button>)}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        <div className="mx-auto flex w-full max-w-[760px] shrink-0 flex-col gap-2 px-6 pb-5">
          {followups && <div className="flex flex-wrap justify-center gap-2">{followups.map((f) => <Button key={f} size="sm" variant="secondary" onClick={() => send(f)}>{f}</Button>)}</div>}
          {copilot.unavailable ? (
            <div className="flex min-h-[88px] items-center justify-center rounded-xl border border-border-default bg-bg-surface-subtle text-body-small-regular text-text-muted">Ask Viola is unavailable</div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex flex-col gap-2 rounded-xl border border-border-default bg-bg-surface p-3 focus-within:outline-2 focus-within:outline-accent-primary">
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(draft); } }} rows={1}
                placeholder="Ask about your portfolio, markets or documents…" aria-label="Message Ask Viola" className="resize-none bg-transparent text-body-small text-text-primary outline-none placeholder:text-text-muted" />
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 items-center gap-[6px] rounded-md border border-border-default px-2 text-caption-medium text-text-secondary"><Eye size={12} aria-hidden />Sees: Portfolio · {d.account.id}</span>
                <span className="flex-1" />
                <input ref={fileRef} type="file" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) send(`Attached ${f.name}`); e.target.value = ""; }} />
                <Button type="button" variant="ghost" size="xs" icon={Paperclip} aria-label="Attach a file" onClick={() => fileRef.current?.click()} />
                <Button type="submit" size="xs" icon={ArrowUp} aria-label="Send" disabled={!draft.trim()} />
              </div>
            </form>
          )}
          <p className="text-caption-default text-text-muted">Viola AI can make mistakes. This is not investment advice.</p>
        </div>
      </section>

      {/* sources */}
      {src && (
        <aside aria-label="Sources for this answer" className="hidden w-[280px] shrink-0 flex-col gap-3 border-l border-border-default bg-bg-surface p-4 xl:flex">
          <div className="flex items-center justify-between"><h2 className="text-title-card text-text-primary">Sources for this answer</h2><Button variant="ghost" size="xs" icon={X} aria-label="Close sources" onClick={() => copilot.setSources(null)} /></div>
          <ol className="flex flex-col gap-2">
            {src.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-lg border border-border-default p-3">
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm bg-bg-surface-subtle text-caption-medium text-text-secondary">{i + 1}</span>
                <span className="flex flex-col"><span className="text-label-strong text-text-primary">{s.title}</span><span className="text-caption-default text-text-secondary">{s.detail}</span></span>
              </li>
            ))}
          </ol>
          <h3 className="pt-2 text-caption-strong uppercase text-text-muted">Referenced data</h3>
          <dl className="flex flex-col gap-2">
            {[["Value, 4 Jun close", eur(d.week.start)], ["Value, 11 Jun close", eur(d.week.end)], ["Net deposits", `+${eur(d.week.deposits)}`], ["Market movement", `+${eur(d.week.market)}`]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 text-caption-medium"><dt className="text-text-secondary">{k}</dt><dd className="tnum text-text-primary">{v}</dd></div>
            ))}
          </dl>
        </aside>
      )}
    </div>
  );
}

/** Phones (under 768 px) get the 📱 Mobile layout; everything else the desktop page. */
export default function Assistant() {
  const { mobile } = useStarter();
  return mobile ? <MobileCopilot /> : <AssistantDesktop />;
}
