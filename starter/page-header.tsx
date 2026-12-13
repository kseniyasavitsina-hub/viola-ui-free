"use client";

import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Button } from "@/components/viola/button";
import { dataset as d } from "@/lib/dataset";
import { NotificationsBell } from "./notifications";
import { useStarter } from "./shell";
import { PortfolioActions } from "./mobile/portfolio";

/** The header row from the Figma screens: heading/page title, account line, Place Trade · Deposit · Withdraw. */
export function PageHeader({ title }: { title: string }) {
  const { openTicket, openDeposit, openWithdraw, rail, toggleRail, mobile } = useStarter();
  const onPortfolio = usePathname().startsWith("/dashboard");
  return (
    <div className="@container max-md:contents"><div className={cn("flex flex-col items-start max-md:contents @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:gap-4", mobile ? "gap-4" : "gap-5")}>
      <div className="flex flex-col gap-1 max-md:!order-0">
        <h1 className="text-heading-page text-text-primary">{title}</h1>
        <p className="text-body-small-regular text-text-secondary">Viola Account {d.account.id} • Cash Account</p>
      </div>
      {mobile ? <div className="w-full max-md:!order-2"><PortfolioActions /></div> : <div className="flex flex-wrap items-center gap-3">
        <NotificationsBell />
        <Button iconLeft={Plus} onClick={() => openTicket()}>Place Trade</Button>
        <Button variant="secondary" onClick={openDeposit}>Deposit</Button>
        <Button variant="secondary" onClick={openWithdraw}>Withdraw</Button>
        {/* Watchlist rail on/off on every Portfolio tab (from 768 px; remembered) */}
        {onPortfolio && <Button variant="secondary" aria-pressed={rail} title={rail ? "Hide watchlist" : "Show watchlist"} className="hidden md:inline-flex" onClick={toggleRail}>Watchlist</Button>}
      </div>}
    </div></div>
  );
}
