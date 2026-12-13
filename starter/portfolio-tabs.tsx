"use client";

import { usePathname, useRouter } from "next/navigation";
import { TabBar } from "@/components/viola/tabs";

/** The Portfolio tab bar from the Figma screens. Each tab is a route under /dashboard. */
const TABS: { label: string; href?: string }[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Performance", href: "/dashboard/performance" },
  { label: "Balances", href: "/dashboard/balances" },
  { label: "Income", href: "/dashboard/income" },
  { label: "Recurring", href: "/dashboard/recurring" },
  { label: "Portfolio News", href: "/dashboard/news" },
  { label: "Insights", href: "/dashboard/insights" },
];

export function PortfolioTabs() {
  const router = useRouter();
  const path = usePathname();
  const current = [...TABS].reverse().find((t) => t.href && path.startsWith(t.href))?.label ?? "Dashboard";
  return (
    <TabBar className="max-md:!order-1" aria-label="Portfolio sections" value={current} options={TABS.map((t) => ({ value: t.label, label: t.label }))}
      onValueChange={(v) => {
        router.push(TABS.find((x) => x.label === v)!.href!);
      }} />
  );
}
