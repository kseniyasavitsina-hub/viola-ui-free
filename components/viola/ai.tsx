"use client";

import * as React from "react";
import { ArrowUp, Expand, MoreHorizontal, Plus, X } from "lucide-react";
import { Menu, type MenuEntry } from "./menu";
import { cn } from "@/lib/cn";
import { ScrollArea } from "./scroll-area";
import { Button } from "./button";
import { Tag } from "./tag";
import { Modal } from "./modal";

/**
 * AI components — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): ai-insights-strip 403:12281 · ai-market-brief 403:12324 · ai-order-help 401:12025 · ai-tax-summary 401:12057 · ai-deposit-help 402:2 · Modal templates 2332:217 · ai-chat-launcher 2043:4064 · ai-chat-panel-welcome 2043:4066 · ai-chat-panel-conversation-2 2043:4129 · -3 2043:4096
 *
 * Figma: 📊 AI Insights (ai-insights-strip, ai-market-brief, ai-order-help, ai-tax-summary, ai-deposit-help),
 *        📊 Modals › Modal templates type=AI approval, 📊 Copilot (ai-chat-launcher, ai-chat-panel-*).
 *
 * Four rules, built into the props so they can't be skipped:
 *   1. Labelled  — the AI icon and the words "AI-generated" (`label`, required). Inside the chat panel the
 *                  "Ask Viola" header labels the whole surface.
 *   2. Sourced   — every surface says where its claims come from (`source`, required).
 *   3. Dismissible — a visible close control (`onDismiss`); AI is never the only way to do a task.
 *   4. Reversible — nothing runs until the customer approves. Never investment or tax advice.
 * Every figure an AI surface quotes must match the portfolio on the same screen (pass it from the dataset).
 *
 * Panel: accent/primary-subtle, r12, 16 L/R · 20 T · 24 B, 16 px gap; head = 16 px icon/ai + title/card + label.
 */

export function AIIcon({ size = 16, className }: { size?: number; className?: string }) {
  // icon/ai (Figma 401:5): a filled four-point sparkle, 13.3 px inside a 16 px box. Accent by default.
  return (
    <svg width={size} height={size} viewBox="-1.333 -1.333 16 16" fill="currentColor" className={cn("shrink-0", !/(^|\s)text-/.test(className ?? "") && "text-accent-primary", className)} aria-hidden>
      <path d="M5.29 9a1.33 1.33 0 0 0-.958-.958L.242 6.987a.333.333 0 0 1 0-.641l4.09-1.055a1.33 1.33 0 0 0 .958-.958L6.345.243a.333.333 0 0 1 .642 0l1.054 4.09a1.33 1.33 0 0 0 .958.958l4.09 1.054a.333.333 0 0 1 0 .643L8.999 8.042a1.33 1.33 0 0 0-.958.958l-1.055 4.09a.333.333 0 0 1-.642 0L5.29 9Z" />
    </svg>
  );
}

type PanelProps = {
  title: string;
  /** Rule 1. Short ("AI-generated") as a tag, or a sentence under the title ("AI-generated from your account activity · not tax advice"). */
  label: string;
  labelAs?: "tag" | "subtitle";
  /** Rule 2. Where the claims come from. */
  source: React.ReactNode;
  /** Rule 3. */
  onDismiss: () => void;
  children: React.ReactNode;
  className?: string;
};

export function AIPanel({ title, label, labelAs = "tag", source, onDismiss, children, className }: PanelProps) {
  const id = React.useId();
  return (
    <section data-ai="" aria-labelledby={id} className={cn("flex flex-col gap-4 rounded-xl bg-accent-primary-subtle px-4 pb-6 pt-5", className)}>
      <div className="flex items-start gap-[10px]">
        <AIIcon className="mt-[3px]" />
        <div className={cn("flex min-w-0 flex-1 flex-col", labelAs === "tag" ? "items-start gap-2" : "gap-px")}>
          <h3 id={id} className="text-title-card text-text-primary">{title}</h3>
          {labelAs === "tag" ? <Tag>{label}</Tag> : <span className="text-caption-medium text-text-secondary">{label}</span>}
        </div>
        <Button variant="ghost" size="xs" icon={X} aria-label={`Dismiss ${title}`} onClick={onDismiss} />
      </div>
      {children}
      <p className="text-caption-medium text-text-muted">{source}</p>
    </section>
  );
}

/* ---------- ai note (Income, Recurring, New plan rails) ---------- */

/**
 * A compact AI note for a side rail (Figma "ai-note"): accent/primary-subtle, r12, 20 px padding, 10 px gap.
 * Head: 16 px icon/ai + label/default in accent/primary ("AI-generated · not tax advice") + ghost xs dismiss.
 * Body body/small text/primary; source caption/default text/secondary. Same four rules as AIPanel.
 */
export function AINote({ label, source, onDismiss, children, className }: { label: string; source: React.ReactNode; onDismiss: () => void; children: React.ReactNode; className?: string }) {
  return (
    <aside data-ai="" aria-label={label} className={cn("flex flex-col gap-[10px] rounded-xl bg-accent-primary-subtle p-5", className)}>
      <div className="flex items-center gap-2">
        <AIIcon />
        <span className="flex-1 text-label-default text-accent-primary">{label}</span>
        <Button variant="ghost" size="xs" icon={X} aria-label="Dismiss" onClick={onDismiss} />
      </div>
      <div className="text-body-small text-text-primary">{children}</div>
      <p className="text-caption-default text-text-secondary">{source}</p>
    </aside>
  );
}

/* ---------- ai-insights-strip ---------- */

export type Insight = { text: string; tag?: string };

export function InsightsStrip({ insights, source, onDismiss }: { insights: Insight[]; source: React.ReactNode; onDismiss: () => void }) {
  return (
    <AIPanel title="Insights" label="AI-generated" source={source} onDismiss={onDismiss}>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {insights.map((it) => (
          <div key={it.text} className="flex flex-col gap-[10px] rounded-xl border border-border-default bg-bg-surface-subtle p-[14px]">
            <AIIcon className="text-icon-nav" />
            <p className="flex-1 text-number-table tnum text-text-primary">{it.text}</p>
            {it.tag && <div><Tag>{it.tag}</Tag></div>}
          </div>
        ))}
      </div>
    </AIPanel>
  );
}

/* ---------- ai-market-brief ---------- */

export function MarketBrief({ title = "AI News Trends", points, source, onDismiss }: { title?: string; points: string[]; source: React.ReactNode; onDismiss: () => void }) {
  return (
    <AIPanel title={title} label="AI-generated · not investment advice" source={source} onDismiss={onDismiss}>
      <ul className="flex flex-col gap-[10px]">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-2 text-body-small-regular text-text-secondary">
            <span className="mt-[7px] size-[5px] shrink-0 rounded-full bg-accent-primary" aria-hidden />{p}
          </li>
        ))}
      </ul>
    </AIPanel>
  );
}

/* ---------- ai-order-help / ai-tax-summary / ai-deposit-help ---------- */

export type HelpItem = { eyebrow?: string; title?: string; figure?: string; figureTone?: "positive" | "negative"; body: string };

export function AIHelp({ title, label, intro, items, explain, askLabel, questions, onAsk, source, onDismiss }: {
  title: string; label: string; intro?: string; items: HelpItem[]; explain?: string[];
  askLabel: string; questions: string[]; onAsk?: (q: string) => void; source: React.ReactNode; onDismiss: () => void;
}) {
  return (
    <AIPanel title={title} label={label} labelAs="subtitle" source={source} onDismiss={onDismiss}>
      {intro && <p className="text-body-small text-text-primary">{intro}</p>}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
        {items.map((it) => (
          <div key={(it.eyebrow ?? "") + (it.title ?? it.figure)} className="flex flex-col gap-1 rounded-lg bg-bg-surface px-[14px] pb-4 pt-[14px]">
            {it.eyebrow && <span className="text-caption-medium uppercase text-text-muted">{it.eyebrow}</span>}
            {it.title && <span className="text-body-strong text-text-primary">{it.title}</span>}
            {it.figure && <span className={cn("text-number-large tnum", it.figureTone === "positive" ? "text-semantic-positive" : it.figureTone === "negative" ? "text-semantic-negative" : "text-text-primary")}>{it.figure}</span>}
            <span className={it.figure ? "text-caption-medium text-text-secondary" : "text-body-small-regular text-text-secondary"}>{it.body}</span>
          </div>
        ))}
      </div>
      {explain && <div className="flex flex-col gap-2">{explain.map((e) => <p key={e} className="text-body-small text-text-secondary">{e}</p>)}</div>}
      <div className="flex flex-col gap-2">
        <span className="text-caption-medium uppercase text-text-muted">{askLabel}</span>
        <div className="flex flex-wrap gap-2">{questions.map((q) => <Button key={q} size="sm" variant="secondary" onClick={() => onAsk?.(q)}>{q}</Button>)}</div>
      </div>
    </AIPanel>
  );
}

/* ---------- Modal templates type=AI approval ---------- */

export function AIApprovalModal({ open, onOpenChange, reason, rows, onApprove, onDecline, inline }: {
  open: boolean; onOpenChange: (o: boolean) => void; reason: string; rows: [string, string][]; onApprove: () => void; onDecline: () => void; inline?: boolean;
}) {
  return (
    <Modal inline={inline} open={open} onOpenChange={onOpenChange} size="sm" title="Approve this order?" description={reason}
      footer={<><Button variant="secondary" onClick={onDecline}>Decline</Button><Button onClick={onApprove}>Approve & place order</Button></>}>
      <dl className="flex flex-col rounded-md border border-border-subtle">
        {rows.map(([k, v], i) => (
          <div key={k} className={cn("flex items-center justify-between px-3 py-2", i < rows.length - 1 && "border-b border-border-subtle")}>
            <dt className="text-body-small-regular text-text-secondary">{k}</dt>
            <dd className="text-number-table tnum text-text-primary">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="flex items-center gap-2 text-caption-default text-text-muted"><AIIcon size={12} />AI-generated. Nothing is placed until you approve.</p>
    </Modal>
  );
}

/* ---------- ai-chat-launcher ---------- */

export function ChatLauncher({ onClick, open }: { onClick: () => void; open?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label="Ask Viola" aria-expanded={open}
      className="inline-flex size-[52px] items-center justify-center rounded-full bg-accent-primary text-text-on-accent shadow-floating outline-none transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary">
      <AIIcon size={22} className="text-current" />
    </button>
  );
}

/* ---------- ai-chat-panel ---------- */

export type ChatMessage =
  | { role: "user"; text: string }
  | {
      role: "ai"; text: React.ReactNode;
      /** Text links under the answer (Undo, Explain…). */
      actions?: { label: string; onClick: () => void }[];
      /** A card, chart or table that belongs to the answer. */
      attachment?: React.ReactNode;
      source?: string;
      /** A status line above the answer, e.g. "Proposed order approved · Sell 5 VWCE". */
      header?: React.ReactNode;
      /** The AI label line at the bottom ("Proposed by AI. Nothing is placed until you approve."). */
      note?: React.ReactNode;
      /** Suggested next questions shown under this answer (right-aligned chips). */
      followups?: string[];
      /** Plain-text version for Copy conversation. */
      plain?: string;
      /** Sources behind the answer (the full page lists them in its Sources panel). */
      cites?: { title: string; detail: string }[];
      /** Plain message without the answer bubble (system notices such as "Viola AI is unavailable"). */
      bare?: boolean;
    };

export function ChatPanel({ name, intro = "Ask about your portfolio — I answer from your own account, not general advice.", messages, suggestions, followups, onSend, onClose, onExpand, menu, unavailable, className }: {
  name: string; intro?: string; messages: ChatMessage[]; suggestions?: string[]; followups?: string[]; onSend: (text: string) => void; onClose: () => void; onExpand?: () => void;
  /** Viola AI can't answer right now: the composer is replaced by a notice. */
  unavailable?: boolean;
  /** Items for the ⋯ menu in the header (New chat, Copy conversation…). Without items the button isn't shown. */
  menu?: MenuEntry[]; className?: string;
}) {
  const [draft, setDraft] = React.useState("");
  const fileRef = React.useRef<HTMLInputElement>(null);
  const endRef = React.useRef<HTMLDivElement>(null);
  // Keep the newest message in view
  React.useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages.length]);
  const send = (t: string) => { const v = t.trim(); if (v) { onSend(v); setDraft(""); } };
  return (
    <aside aria-label="Ask Viola" className={cn("flex h-full w-[350px] flex-col border-l border-border-default bg-bg-surface", className)}>
      <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border-subtle pl-[14px] pr-[10px]">
        <AIIcon />
        <h2 className="flex-1 text-title-card text-text-primary">Ask Viola</h2>
        {onExpand && <Button variant="ghost" size="xs" icon={Expand} aria-label="Open full page" onClick={onExpand} />}
        {menu?.length ? <Menu width={220} items={menu} trigger={(t) => <Button variant="ghost" size="xs" icon={MoreHorizontal} aria-label="More" {...t} />} /> : null}
        <Button variant="ghost" size="xs" icon={X} aria-label="Close Ask Viola" onClick={onClose} />
      </header>
      <ScrollArea className="min-h-0 flex-1" viewportClassName="flex flex-col gap-[10px] p-[14px]" aria-live="polite">
        {messages.length === 0 ? (
          <div className="m-auto flex max-w-[280px] flex-col items-center gap-3 text-center">
            <span className="inline-flex size-[40px] items-center justify-center rounded-full bg-accent-primary-subtle"><AIIcon size={18} /></span>
            <div className="text-title-card text-text-primary">Hello, {name}</div>
            <p className="text-body-small-regular text-text-secondary">{intro}</p>
            <div className="flex flex-col items-center gap-[6px]">{suggestions?.map((s) => <Button key={s} size="sm" variant="secondary" onClick={() => send(s)}>{s}</Button>)}</div>
          </div>
        ) : (
          <>
            {messages.map((m, i) => m.role === "user" ? (
              <div key={i} className="flex justify-end"><div className="max-w-[85%] rounded-xl bg-accent-primary px-3 py-[9px] text-body-small text-text-on-accent">{m.text}</div></div>
            ) : (
              <React.Fragment key={i}>
                {m.bare ? <div className="text-body-small text-text-primary">{m.text}</div> : (
                <div className="flex flex-col gap-[10px] rounded-xl bg-bg-hover px-3 py-[10px]">
                  {m.header}
                  <div className="text-body-small text-text-primary">{m.text}</div>
                  {m.attachment}
                  {m.source && <p className="text-caption-default text-text-muted">Source: {m.source}</p>}
                  {m.actions && <div className="flex gap-3">{m.actions.map((a) => <button key={a.label} type="button" onClick={a.onClick} className="rounded-xs text-label-strong text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary">{a.label}</button>)}</div>}
                  {m.note && <p className="flex items-center gap-[6px] text-caption-default text-text-muted"><AIIcon size={12} />{m.note}</p>}
                </div>
                )}
                {m.followups && i === messages.length - 1 && <div className="flex flex-col items-end gap-[6px]">{m.followups.map((f) => <Button key={f} size="sm" variant="secondary" onClick={() => send(f)}>{f}</Button>)}</div>}
              </React.Fragment>
            ))}
            <div ref={endRef} />
            {followups && <div className="flex flex-col items-end gap-[6px]">{followups.map((f) => <Button key={f} size="sm" variant="secondary" onClick={() => send(f)}>{f}</Button>)}</div>}
          </>
        )}
      </ScrollArea>
      <footer className="flex shrink-0 flex-col gap-2 border-t border-border-subtle px-[14px] py-3">
        {unavailable ? (
          <div className="flex min-h-[66px] items-center justify-center rounded-lg border border-border-default bg-bg-surface-subtle text-body-small-regular text-text-muted">Ask Viola is unavailable</div>
        ) : (
        <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex min-h-[66px] items-end gap-2 rounded-lg border border-border-default bg-bg-surface py-2 pl-[10px] pr-2 focus-within:outline-2 focus-within:outline-accent-primary">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(draft); } }}
            rows={2} placeholder="Ask a question or request…" aria-label="Message Ask Viola" className="min-w-0 flex-1 resize-none self-stretch bg-transparent text-body-small text-text-primary outline-none placeholder:text-text-muted" />
          <input ref={fileRef} type="file" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onSend(`Attached ${f.name}`); e.target.value = ""; }} />
          <Button type="button" variant="ghost" size="xs" icon={Plus} aria-label="Attach a file" onClick={() => fileRef.current?.click()} />
          <Button type="submit" size="xs" icon={ArrowUp} aria-label="Send" disabled={!draft.trim()} />
        </form>
        )}
        <p className="text-caption-default text-text-muted">Viola AI can make mistakes. This is not investment advice.</p>
      </footer>
    </aside>
  );
}
