"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CircleAlert, Clock, FileText, WifiOff, XCircle } from "lucide-react";
import { Button } from "@/components/viola/button";
import { Checkbox } from "@/components/viola/checkbox";
import { Input } from "@/components/viola/input";
import { Modal } from "@/components/viola/modal";
import { Bone } from "@/components/viola/skeleton";
import { dataset as d, variant } from "@/lib/dataset";

/**
 * App-wide states — Figma 🖥️ States: Connection banner (2546:2028), Session expired (2546:2284) and the skeletons
 * (Summary dashboard 2545:901, Holdings table 2545:1256, Stock detail 2545:1761). Triggered from the sidebar's
 * demo-state menu.
 */

export function ConnectionBanner({ onRetry }: { onRetry: () => void }) {
  const [trying, setTrying] = React.useState(false);
  return (
    <div role="status" className="shrink-0 px-6 pt-4 md:px-8">
      <div className="flex h-[40px] items-center gap-3 rounded-lg border border-semantic-warning-border bg-semantic-warning-subtle px-4 text-body-small text-text-primary">
        <WifiOff size={16} className="shrink-0 text-semantic-warning" aria-hidden />
        <span className="flex-1 truncate"><strong>Prices delayed · reconnecting.</strong> Quotes may be up to 15 seconds old. Orders still fill at the live price.</span>
        <button type="button" disabled={trying} onClick={() => { setTrying(true); setTimeout(onRetry, 900); }} className="cursor-pointer rounded-sm text-label-strong text-semantic-warning outline-none transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-accent-primary disabled:cursor-default disabled:opacity-60">{trying ? "Reconnecting…" : "Retry now"}</button>
      </div>
    </div>
  );
}

export function SessionExpiredModal({ open, ticket, onSignIn, onSignOut }: { open: boolean; ticket: boolean; onSignIn: () => void; onSignOut: () => void }) {
  const [pw, setPw] = React.useState("");
  const [trust, setTrust] = React.useState(true);
  React.useEffect(() => { if (open) setPw(""); }, [open]);
  return (
    <Modal open={open} onOpenChange={() => {}} size="md" title="Your session has expired"
      description="For your security we sign you out after 30 minutes without activity. Sign in again to carry on."
      footer={<><Button variant="secondary" onClick={onSignOut}>Sign out</Button><Button disabled={!pw} onClick={onSignIn}>Sign in</Button></>}>
      {ticket && (
        <div className="flex items-center gap-3 rounded-lg bg-bg-surface-subtle px-4 py-3">
          <FileText size={16} className="text-icon-muted" aria-hidden />
          <span className="flex flex-col"><span className="text-label-strong text-text-primary">Your order ticket is saved</span><span className="text-caption-default text-text-secondary">Saved ticket · not sent</span></span>
        </div>
      )}
      <Input label="EMAIL" value={d.account.customer.email} readOnly disabled />
      <Input label="PASSWORD" type="password" placeholder="Enter your password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
      <Checkbox checked={trust} onCheckedChange={setTrust}>Trust this device for 30 days</Checkbox>
    </Modal>
  );
}

const card = "flex flex-col gap-3 rounded-xl border border-border-default bg-bg-surface p-5";

/** The skeleton that matches the page being loaded. */
export function RouteSkeleton({ path }: { path: string }) {
  const detail = /^\/(markets\/[A-Z]|fund\/)/.test(path);
  const dash = path === "/dashboard";
  return (
    <div role="status" aria-label="Loading" className="flex min-w-0 flex-1 flex-col gap-6 overflow-hidden p-6 md:p-8">
      <div className="flex flex-col gap-2"><Bone w={180} h={28} /><Bone w={240} h={12} /></div>
      {!detail && <div className="flex gap-6">{[80, 96, 72, 88, 104].map((w, i) => <Bone key={i} w={w} h={12} />)}</div>}
      {detail ? (
        <div className="grid gap-6 @container lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className={card}><Bone w={120} h={14} /><Bone w={200} h={36} /><Bone w={160} /><Bone h={260} className="w-full" r={8} /><div className="flex gap-2">{[0, 1, 2, 3, 4].map((i) => <Bone key={i} w={36} h={20} r={6} />)}</div></div>
          <div className="flex flex-col gap-6">{[0, 1].map((k) => <div key={k} className={card}><Bone w={110} h={14} />{[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex justify-between"><Bone w={90} /><Bone w={60} /></div>)}</div>)}</div>
        </div>
      ) : (<>
        {dash && <div className={card}><Bone w={140} h={12} /><Bone w={220} h={36} /><Bone h={200} className="w-full" r={8} /></div>}
        {!dash && <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className={card}><Bone w={90} /><Bone w={150} h={24} /><Bone w={120} /></div>)}</div>}
        <div className="flex flex-col rounded-xl border border-border-default bg-bg-surface">
          <div className="flex items-center justify-between p-5"><Bone w={120} h={14} /><Bone w={180} h={28} r={8} /></div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex h-[56px] items-center gap-6 border-t border-border-subtle px-5">
              <div className="flex w-[30%] flex-col gap-[6px]"><Bone w={70} h={12} /><Bone w={130} /></div>
              <Bone w={80} className="hidden md:block" /><Bone w={60} className="ml-auto" /><Bone w={70} /><Bone w={50} r={4} className="hidden md:block" />
            </div>
          ))}
        </div>
      </>)}
      <span className="sr-only">Loading {d.account.id}</span>
    </div>
  );
}

/**
 * Account verification banner — Figma 🖥️ Onboarding › KYC pending — Home banner (2507:1791). Shown on the dashboard
 * and Trade while the account isn't approved. Setup steps: email verified, profile, questionnaire, first deposit,
 * verification approved.
 */
export function KycBanner({ state, trade }: { state: "pending" | "info" | "rejected"; trade?: boolean }) {
  const router = useRouter();
  const funded = variant() !== "new";
  const done = 3 + (funded ? 1 : 0);
  const copy = {
    pending: { title: "Your account is being verified", body: trade ? "Trading unlocks once it’s approved, usually within 1 business day. You can build an order and preview it now." : "We’re checking your proof of address, usually within 1 business day. You can deposit and browse markets now. Trading unlocks once it’s approved.", tone: "border-accent-primary-border bg-accent-primary-subtle", icon: <Clock size={16} className="shrink-0 text-accent-primary" aria-hidden /> },
    info: { title: "We need a few more documents", body: "3 items need another upload before we can approve your account. Reply by 2 Jul 2026.", tone: "border-semantic-error-border bg-semantic-error-subtle", icon: <CircleAlert size={16} className="shrink-0 text-semantic-error" aria-hidden /> },
    rejected: { title: "We can’t open a Viola account for you", body: "Your €1,000.00 deposit is on its way back to Northwind Bank •••• 4821, arriving by 17 Jun 2026.", tone: "border-semantic-error-border bg-semantic-error-subtle", icon: <XCircle size={16} className="shrink-0 text-semantic-error" aria-hidden /> },
  }[state];
  return (
    <div role="status" className="px-6 pt-4 md:px-8">
      <div className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${copy.tone}`}>
        {copy.icon}
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="text-body-strong text-text-primary">{copy.title}</span>
          <span className="text-caption-default text-text-secondary">{copy.body}</span>
        </div>
        {state !== "rejected" && (
          <div className="hidden w-[132px] shrink-0 flex-col gap-1 lg:flex">
            <span className="whitespace-nowrap text-caption-default text-text-secondary">Account setup · {done} of 5</span>
            <span className="h-[4px] rounded-full bg-border-default"><span className="block h-full rounded-full bg-accent-primary" style={{ width: `${(done / 5) * 100}%` }} /></span>
          </div>
        )}
        <Button variant="secondary" size="sm" onClick={() => router.push("/settings/verification")}>{state === "info" ? "Upload documents" : "View status"}</Button>
      </div>
    </div>
  );
}

/**
 * Appropriateness warning — Figma 🖥️ Onboarding › Appropriateness warning (2506:1520). MiFID II: shown before the
 * first trade in a product the investor questionnaire says they haven't traded (crypto by default). It informs, it
 * doesn't block: after ticking the box, Continue anyway goes on. Shown once per session.
 */
export function AppropriatenessModal({ open, onBack, onContinue }: { open: boolean; onBack: () => void; onContinue: () => void }) {
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => { if (open) setOk(false); }, [open]);
  const risks = ["Crypto prices can move 10% or more in a day", "It isn’t covered by investor compensation schemes", "You can lose the whole amount you invest"];
  return (
    <Modal open={open} onOpenChange={(o) => !o && onBack()} size="sm" title="This product may not be appropriate for you"
      footer={<><Button variant="secondary" onClick={onBack}>Go back</Button><Button disabled={!ok} onClick={onContinue}>Continue anyway</Button></>}>
      <div className="flex flex-col gap-4">
        <p className="text-body-small-regular text-text-primary">Based on your answers, crypto may not suit your experience. You told us you haven’t traded crypto before.</p>
        <ul className="flex flex-col gap-2 rounded-lg bg-bg-surface-subtle px-4 py-3">
          {risks.map((r) => <li key={r} className="flex items-center gap-2 text-body-small text-text-primary"><AlertTriangle size={14} className="shrink-0 text-semantic-warning" aria-hidden />{r}</li>)}
        </ul>
        <Checkbox checked={ok} onCheckedChange={setOk}><span className="text-body-small-regular text-text-primary">I understand the risks and want to continue</span></Checkbox>
        <p className="text-caption-default text-text-secondary">This warning is required by EU rules (MiFID II). It doesn’t stop you from trading.</p>
      </div>
    </Modal>
  );
}
