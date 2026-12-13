"use client";

import { useRouter } from "next/navigation";
import { ExternalLink, LockKeyhole } from "lucide-react";
import { Button } from "@/components/viola/button";
import { PortfolioPage, PCard } from "./portfolio-page";
import { fullVersionScreen } from "./full-version-routes";

/** Where the full Viola UI Code is sold. */
export const FULL_VERSION_URL = "https://violaui.com";

/** Shown for any screen that is only in the full version, so every link and menu item in the free version goes somewhere. */
export function FullVersion({ path }: { path: string }) {
  const screen = fullVersionScreen(path)!;
  const body = <Locked name={screen.name} what={screen.what} />;
  // Portfolio tabs keep their tab bar and watchlist, so you can move between tabs as in the full version.
  return path.startsWith("/dashboard/") ? <PortfolioPage><PCard className="flex flex-1 items-center justify-center p-6">{body}</PCard></PortfolioPage>
    : <div className="flex min-h-dvh flex-1 items-center justify-center p-6">{body}</div>;
}

function Locked({ name, what }: { name: string; what: string }) {
  const router = useRouter();
  return (
    <div className="flex max-w-[440px] flex-col items-center gap-3 py-12 text-center">
      <span className="inline-flex size-[40px] items-center justify-center rounded-full bg-accent-primary-subtle text-accent-primary"><LockKeyhole size={18} aria-hidden /></span>
      <span className="text-caption-medium uppercase text-text-muted">Full version</span>
      <h1 className="text-heading-section text-text-primary">{name} is in Viola UI Code</h1>
      <p className="text-body-small-regular text-text-secondary">{what} This free version has the portfolio dashboard and Ask Viola. The full version has every screen, built on the same account.</p>
      <div className="flex flex-wrap justify-center gap-3 pt-1">
        <Button iconRight={ExternalLink} onClick={() => window.open(FULL_VERSION_URL, "_blank", "noopener")}>Get Viola UI Code</Button>
        <Button variant="secondary" onClick={() => router.push("/dashboard")}>Go to dashboard</Button>
      </div>
    </div>
  );
}
