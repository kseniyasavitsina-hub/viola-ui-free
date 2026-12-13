"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Activity, ExternalLink, MapPinOff, RefreshCw, Search, Unplug } from "lucide-react";
import { Button } from "@/components/viola/button";
import { cn } from "@/lib/cn";

/**
 * Full-page errors — Figma 🖥️ States › Error — 404 Page not found (2546:1091) and Error — 500 Something went wrong
 * (2546:1414). Shown inside the app shell. "System status" points at the status page.
 */
export function StatusPage({ code, onRetry, errorId }: { code: 404 | 500; onRetry?: () => void; errorId?: string }) {
  const router = useRouter();
  const is404 = code === 404;
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center p-6">
      <div className="flex max-w-[440px] flex-col items-center gap-3 text-center">
        <span className={cn("inline-flex size-[40px] items-center justify-center rounded-full", is404 ? "text-icon-muted" : "bg-semantic-negative-subtle text-semantic-negative")}>{is404 ? <MapPinOff size={20} aria-hidden /> : <Unplug size={18} aria-hidden />}</span>
        <span className="text-caption-medium uppercase text-text-muted">Error {code}</span>
        <h1 className="text-heading-section text-text-primary">{is404 ? "We can't find that page" : "Something went wrong on our side"}</h1>
        <p className="text-body-small-regular text-text-secondary">{is404 ? "The link may be old, or the page may have moved. Check the address, or go back to your dashboard." : "Your account and your money are safe. We've been alerted and are fixing it. Try again in a few minutes."}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          {is404 ? <><Button onClick={() => router.push("/dashboard")}>Go to dashboard</Button><Button variant="secondary" iconLeft={Search} onClick={() => router.push("/search")}>Search Viola</Button></>
            : <><Button iconLeft={RefreshCw} onClick={onRetry}>Try again</Button><Button variant="secondary" onClick={() => router.push("/dashboard")}>Go to dashboard</Button></>}
        </div>
        <a href="https://status.viola.app" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-sm text-caption-default text-text-secondary outline-none focus-visible:outline-2 focus-visible:outline-accent-primary"><Activity size={12} aria-hidden />System status <span className="inline-flex items-center gap-1 text-text-link hover:text-accent-primary-hover">status.viola.app<ExternalLink size={12} aria-hidden /></span></a>
        {!is404 && <span className="text-caption-default text-text-muted">Error ID {errorId ?? "7F3A-21C9"} · 12 Jun 2026, 10:14 WEST</span>}
      </div>
    </div>
  );
}
