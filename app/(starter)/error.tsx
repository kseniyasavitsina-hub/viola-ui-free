"use client";

import { StatusPage } from "@/starter/status-page";

/** Any page that throws shows the 500 state inside the shell; Try again re-renders it. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <StatusPage code={500} onRetry={reset} errorId={error.digest ? error.digest.slice(0, 9).toUpperCase().replace(/(.{4})/, "$1-") : undefined} />;
}
