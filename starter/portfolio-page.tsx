"use client";

import * as React from "react";
import { ScrollArea } from "@/components/viola/scroll-area";
import { PageHeader } from "./page-header";
import { PortfolioTabs } from "./portfolio-tabs";
import { WatchlistRail } from "./watchlist-rail";

/**
 * The frame every Portfolio tab shares (Figma 🖥️ Portfolio screens): main column with 32 px padding and 24 px gaps,
 * the header row and the tab bar, then the tab's content, with the Watchlist rail on the right (the header's Watchlist
 * button shows or hides it). From 768 px the page is one screen tall and each column scrolls inside.
 */
export function PortfolioPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col md:h-dvh md:flex-row md:overflow-hidden">
      <ScrollArea className="min-w-0 flex-1 md:h-dvh" viewportClassName="@container flex flex-col gap-5 px-4 pb-[40px] pt-6 md:gap-6 md:p-8 [&>*]:shrink-0 max-md:[&>*]:order-3">
        <PageHeader title="Portfolio" />
        <PortfolioTabs />
        {children}
      </ScrollArea>
      <WatchlistRail />
    </div>
  );
}

/** A Portfolio card: bg/surface, 1 px border/default, r12. */
export function PCard({ children, className = "", as: Tag = "section", ...rest }: { children: React.ReactNode; className?: string; as?: "section" | "div" } & React.HTMLAttributes<HTMLElement>) {
  return <Tag className={`rounded-xl border border-border-default bg-bg-surface ${className}`} {...rest}>{children}</Tag>;
}

/** Card title (title/card) with an optional caption/default subtitle. */
export function CardTitle({ title, subtitle, action }: { title: string; subtitle?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-col gap-[2px]">
        <h2 className="text-title-card text-text-primary">{title}</h2>
        {subtitle && <p className="text-caption-default text-text-secondary">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Summary card (Income, Recurring): caption/medium label (uppercase), subheading/stat figure, caption/default note. */
export function StatCard({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <PCard className="flex flex-col gap-1 px-4 py-5">
      <span className="text-caption-medium uppercase text-text-muted">{label}</span>
      <span className="text-subheading-stat tnum text-text-primary">{value}</span>
      {note && <span className="text-caption-default text-text-secondary">{note}</span>}
    </PCard>
  );
}
