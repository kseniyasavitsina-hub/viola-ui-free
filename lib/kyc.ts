"use client";

import * as React from "react";

/**
 * Account verification (KYC) demo state, kept in the browser so the demo states can be clicked without a backend.
 *
 * DEMO ONLY — not a pattern to ship: the verification state (`viola-kyc`) is a demo switch in localStorage. Anyone can
 * change it in the browser, so it must never decide what a customer may do. Real checks — is the account verified,
 * may it trade or withdraw — belong on the server, on every request that places an order or moves money.
 * See "Security" in AGENTS.md.
 */

export type Kyc = "verified" | "pending" | "info" | "rejected";
export const KYC_KEY = "viola-kyc";

export function kyc(): Kyc {
  try {
    // demo switch only — the server decides whether an account is verified (see the note at the top of this file)
    const v = localStorage.getItem(KYC_KEY);
    return v === "pending" || v === "info" || v === "rejected" ? v : "verified";
  } catch {
    return "verified";
  }
}
export function setKyc(v: Kyc) {
  try { localStorage.setItem(KYC_KEY, v); } catch {}
  window.dispatchEvent(new Event("viola-kyc"));
}
/** Current verification state, updated when another part of the app changes it. */
export function useKyc(): Kyc {
  const [v, setV] = React.useState<Kyc>("verified");
  React.useEffect(() => {
    const sync = () => setV(kyc());
    sync();
    window.addEventListener("viola-kyc", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("viola-kyc", sync); window.removeEventListener("storage", sync); };
  }, []);
  return v;
}

/* ── One auth attempt ─────────────────────────────────────────────── */
