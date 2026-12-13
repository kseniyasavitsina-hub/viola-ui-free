"use client";

import * as React from "react";
import Link from "next/link";
import { MoreVertical, Search, type LucideIcon } from "lucide-react";
import { Menu, type MenuEntry } from "@/components/viola/menu";
import { cn } from "@/lib/cn";
import { Button } from "@/components/viola/button";

/**
 * Phone building blocks — Figma 📱 Mobile (375 px frames). A 16 px page gutter, 20 px between cards; cards are
 * bg/surface, 1 px border/default, r12, 16 px padding, title/card heading with an optional ⋮ menu or link on the right.
 */

export function MPage({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex w-full min-w-0 flex-col gap-5 px-4 pb-[40px] pt-6 max-md:[&>*]:order-3", className)}>{children}</div>;
}

/**
 * Page actions on phones — one pattern everywhere: a row of our standard icon buttons (Button, icon only, full cell width) with a label under each
 * (primary action first and filled, the rest outlined). Replaces rows of text buttons that wrapped differently per page.
 */
export type MAction = { label: string; icon: LucideIcon; onClick: () => void; primary?: boolean; disabled?: boolean };
export function MActions({ items }: { items: MAction[] }) {
  return (
    <div className="grid w-full gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(items.length, 4)}, minmax(0, 1fr))` }}>
      {items.map(({ label, icon, onClick, primary, disabled }) => (
        <span key={label} className="flex flex-col items-center gap-[6px]">
          <Button icon={icon} aria-label={label} variant={primary ? "primary" : "secondary"} disabled={disabled} onClick={onClick} className="!w-full" />
          <span aria-hidden className="text-center text-caption-medium text-text-primary">{label}</span>
        </span>
      ))}
    </div>
  );
}

export function MHead({ title, sub, children, icon }: { title: string; sub?: React.ReactNode; children?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 max-md:contents">
      <div className="flex items-center gap-3 max-md:!order-0">
        {icon}
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-heading-page text-text-primary">{title}</h1>
          {sub && <p className="text-body-small-regular text-text-secondary">{sub}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-3 max-md:!order-2">{children}</div>}
    </div>
  );
}

export function MCard({ title, action, menu, children, className, id, hero }: { title?: React.ReactNode; action?: React.ReactNode; menu?: MenuEntry[]; children: React.ReactNode; className?: string; id?: string; /** The page's main chart card: styles can restyle it (data-hero), as on desktop. */ hero?: boolean }) {
  return (
    <section id={id} data-hero={hero ? "" : undefined} className={cn("flex min-w-0 flex-col gap-3 rounded-xl border border-border-default bg-bg-surface p-4", className)}>
      {(title || action || menu) && (
        <div className="flex min-h-[28px] items-center justify-between gap-3">
          {title && <h2 className="text-title-card text-text-primary">{title}</h2>}
          {action}
          {menu && <Menu width={220} trigger={(t) => <button type="button" aria-label={`More for ${typeof title === "string" ? title : "this card"}`} className="inline-flex size-[28px] items-center justify-center rounded-md text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary" {...t}><MoreVertical size={16} aria-hidden /></button>} items={menu} />}
        </div>
      )}
      {children}
    </section>
  );
}

/** Label / value rows. */
export function MRows({ rows, className }: { rows: [React.ReactNode, React.ReactNode, string?][]; className?: string }) {
  return (
    <dl className={cn("flex flex-col gap-3", className)}>
      {rows.map(([k, v, tone], i) => (
        <div key={i} className="flex items-baseline justify-between gap-4 text-body-small">
          <dt className="text-text-secondary">{k}</dt>
          <dd className={cn("text-right tnum", tone ?? "text-text-primary")}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Initials({ ticker }: { ticker: string }) {
  return <span aria-hidden className="inline-flex size-[32px] shrink-0 items-center justify-center rounded-full bg-accent-primary-subtle text-caption-medium text-accent-primary">{ticker.slice(0, 2)}</span>;
}
export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return <span aria-hidden className="inline-flex size-[32px] shrink-0 items-center justify-center rounded-md border border-border-subtle bg-bg-surface-subtle text-icon-muted"><Icon size={16} /></span>;
}

/** A list row that opens something: leading tile, title + sub, right-aligned value + sub. Edge to edge on hover. */
export function MListRow({ lead, title, sub, value, valueSub, href, onClick }: { lead?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; value?: React.ReactNode; valueSub?: React.ReactNode; href?: string; onClick?: () => void }) {
  const inner = (
    <>
      {lead}
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className="truncate text-body-strong text-text-primary">{title}</span>
        {sub && <span className="text-caption-default text-text-secondary">{sub}</span>}
      </span>
      {(value || valueSub) && (
        <span className="flex shrink-0 flex-col items-end gap-px">
          {value && <span className="text-body-strong tnum text-text-primary">{value}</span>}
          {valueSub && <span className="text-caption-default tnum">{valueSub}</span>}
        </span>
      )}
    </>
  );
  const cls = "-mx-4 flex items-center gap-3 px-4 py-3 text-left outline-none hover:bg-bg-hover focus-visible:bg-bg-hover";
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={cn(cls, "w-[calc(100%+32px)]")}>{inner}</button>;
  return <div className="flex items-center gap-3 py-3">{inner}</div>;
}
export function MList({ children }: { children: React.ReactNode }) {
  return <div className="-my-1 flex flex-col divide-y divide-border-subtle">{children}</div>;
}

export function MSearch({ value, onChange, placeholder, onSubmit }: { value: string; onChange: (v: string) => void; placeholder: string; onSubmit?: () => void }) {
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} className="flex h-[36px] items-center gap-2 rounded-lg border border-border-default bg-bg-surface px-3 focus-within:border-accent-primary">
      <Search size={14} className="shrink-0 text-icon-muted" aria-hidden />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 bg-transparent text-body-small-regular text-text-primary outline-none placeholder:text-text-muted" />
    </form>
  );
}

/** Underlined tabs that are links to routes (Documents, Settings) or local state. */
export function MTabs<V extends string>({ items, value, onChange }: { items: { value: V; label: string; href?: string }[]; value: V; onChange?: (v: V) => void }) {
  return (
    <div role="tablist" className="flex gap-5 overflow-x-auto border-b border-border-subtle [scrollbar-width:none]">
      {items.map((t) => {
        const on = t.value === value;
        const cls = cn("-mb-px shrink-0 border-b-2 pb-2 text-body-small outline-none focus-visible:text-accent-primary", on ? "border-accent-primary text-accent-primary" : "border-transparent text-text-secondary hover:text-text-primary");
        return t.href
          ? <Link key={t.value} role="tab" aria-selected={on} href={t.href} className={cls}>{t.label}</Link>
          : <button key={t.value} type="button" role="tab" aria-selected={on} onClick={() => onChange?.(t.value)} className={cls}>{t.label}</button>;
      })}
    </div>
  );
}

export const tone = (n: number) => (n > 0 ? "text-semantic-positive" : n < 0 ? "text-semantic-negative" : "text-text-secondary");
export function Disclaimer({ children }: { children: React.ReactNode }) {
  return <p className="text-caption-default text-text-secondary">{children}</p>;
}
