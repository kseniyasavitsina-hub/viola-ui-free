"use client";


import { NotificationsBell } from "./notifications";
import * as React from "react";
import { Breadcrumb, type Crumb } from "@/components/viola/breadcrumb";
import { ScrollArea } from "@/components/viola/scroll-area";
import { cn } from "@/lib/cn";

/** A scrolling page: 32 px padding (24 on phones), 24 px gaps, a container for @-queries. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ScrollArea className="min-w-0 flex-1 md:h-dvh" viewportClassName={cn("@container flex flex-col gap-5 px-4 pb-[40px] pt-6 md:gap-6 md:p-8 [&>*]:shrink-0 max-md:[&>*]:order-3", className)}>
      {children}
    </ScrollArea>
  );
}

/** Breadcrumb, heading/page title (+ badge), a caption line and actions on the right — the detail-page header in Figma. */
export function DetailHeader({ crumbs, title, badge, subtitle, actions }: { crumbs?: Crumb[]; title: string; badge?: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 max-md:contents">
      {crumbs && <div className="max-md:!order-0"><Breadcrumb items={crumbs} /></div>}
      <div className="flex flex-wrap items-end justify-between gap-4 max-md:contents">
        <div className="flex flex-col gap-1 max-md:!order-0">
          <div className="flex items-center gap-3"><h1 className="text-heading-page text-text-primary">{title}</h1>{badge}</div>
          {subtitle && <p className="text-body-small-regular text-text-secondary">{subtitle}</p>}
        </div>
        {(actions || !crumbs) && <div className="flex flex-wrap items-center gap-3 max-md:!order-2 max-md:empty:hidden">{!crumbs && title !== "Notifications" && <NotificationsBell />}{actions}</div>}
      </div>
    </div>
  );
}

/** A card: bg/surface, 1 px border/default, r12, 20/24 px padding, title/card heading. */
export function Panel({ title, subtitle, action, children, className, flush, bare, overflowVisible }: { title?: React.ReactNode; subtitle?: React.ReactNode; action?: React.ReactNode; children?: React.ReactNode; className?: string; flush?: boolean; /** No padding or gap: the content brings its own (tables with headers). */ bare?: boolean; /** Lets a dropdown inside spill past the card. */ overflowVisible?: boolean }) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-xl", overflowVisible ? "overflow-visible" : "overflow-hidden", "border border-border-default bg-bg-surface", bare ? "" : flush ? "gap-4 py-5" : "gap-4 p-5", className)}>
      {(title || action) && (
        <div className={cn("flex flex-wrap items-start justify-between gap-3", flush && "px-5")}>
          <div className="flex flex-col gap-[2px]">
            {title && <h2 className="text-title-card text-text-primary">{title}</h2>}
            {subtitle && <p className="text-caption-default text-text-secondary">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
