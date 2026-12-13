"use client";

import { cn } from "@/lib/cn";
import * as React from "react";
import { Copy as CopyIcon, Landmark, LogOut } from "lucide-react";
import { Alert } from "@/components/viola/alert";
import { Modal } from "@/components/viola/modal";
import { Sheet } from "@/components/viola/sheet";
import { Button } from "@/components/viola/button";
import { Input } from "@/components/viola/input";
import { Checkbox } from "@/components/viola/checkbox";
import { LogoMark } from "@/components/viola/logo-mark";
import { toast } from "@/components/viola/toast";
import { dataset as d, eur, num } from "@/lib/dataset";

/**
 * Money movements and account dialogs used across the starter app, all from lib/dataset.ts:
 * Deposit and Withdraw (SEPA, Northwind Bank) as side panels next to the page, the W-8BEN form and Sign out as modals.
 */

const parse = (s: string) => Number(s.replace(/,/g, ""));

function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col divide-y divide-border-subtle rounded-lg bg-bg-surface-subtle px-3">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-4 py-[10px]">
          <dt className="text-body-small-regular text-text-secondary">{k}</dt>
          <dd className="text-right text-number-table tnum text-text-primary">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** SEPA details for deposits into the Viola account (Figma 🖥️ Transfers › Deposit — SEPA details). */
const sepa = { beneficiary: "Viola Markets B.V.", iban: "PT50 0018 0003 4567 8901 2345 6", bic: "VIOLPTPLXXX", reference: d.account.id };

function Chips({ values, onPick }: { values: [string, number][]; onPick: (v: number) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map(([label, v]) => (
        <button key={label} type="button" onClick={() => onPick(v)}
          className="inline-flex h-[26px] items-center rounded-md border border-border-default px-2 text-label-default tnum text-text-primary outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-accent-primary">{label}</button>
      ))}
    </div>
  );
}

function Method({ text, onChange }: { text: string; onChange?: () => void }) {
  const cls = "rounded-sm text-label-default text-text-link outline-none hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-accent-primary";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-caption-default text-text-secondary">{text}</span>
      {onChange && <button type="button" onClick={onChange} className={cn("cursor-pointer", cls)}>Change method</button>}
    </div>
  );
}

/** Deposit methods, as in Figma 🖥️ Transfers › Deposit (Select a deposit method). */
type DepositMethod = "sepa" | "openbanking" | "wallet" | "card";
const METHODS: { id: DepositMethod; name: string; line: string; desc: string; highlight: string }[] = [
  { id: "openbanking", name: "Open Banking", line: "Open Banking · available in minutes", desc: "Link your bank account and initiate the transfer inside Viola.", highlight: "Available in minutes" },
  { id: "sepa", name: "Bank Transfer · SEPA", line: "SEPA transfer · usually within 1 business day", desc: "Initiate a transfer at your bank, then notify us so we can match it without delay.", highlight: "1 business day or less (EEA) · 1–2 days cross-border" },
  { id: "wallet", name: "Linked Wallet", line: "Linked wallet · international transfers", desc: "Link a payment account, then transfer funds to your Viola account.", highlight: "International transfers" },
  { id: "card", name: "Debit Card", line: "Debit card · instant, 1.0% fee", desc: "Top up instantly with a debit card issued in your name.", highlight: "Instant · 1.0% fee applies" },
];

function MethodPicker({ value, onPick }: { value: DepositMethod; onPick: (m: DepositMethod) => void }) {
  return (
    <div role="radiogroup" aria-label="Deposit method" className="flex flex-col gap-2">
      {METHODS.map((m) => (
        <button key={m.id} type="button" role="radio" aria-checked={value === m.id} onClick={() => onPick(m.id)}
          className={cn("flex cursor-pointer flex-col gap-1 rounded-lg border px-4 py-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-accent-primary",
            value === m.id ? "border-accent-primary bg-accent-primary-subtle" : "border-border-default hover:bg-bg-hover")}>
          <span className="text-body-strong text-text-primary">{m.name}</span>
          <span className="text-caption-default text-text-secondary">{m.desc}</span>
          <span className="text-caption-medium text-text-muted">{m.highlight}</span>
        </button>
      ))}
    </div>
  );
}

function Copy({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-[10px]">
      <span className="flex flex-col gap-px"><span className="text-caption-medium text-text-muted">{label}</span><span className="text-body-small tnum text-text-primary">{value}</span></span>
      <Button variant="ghost" size="xs" icon={CopyIcon} aria-label={`Copy ${label}`} onClick={async () => {
        try { await navigator.clipboard.writeText(value.replace(/\s/g, label === "IBAN" ? "" : " ")); toast({ tone: "success", title: `${label} copied` }); } catch { toast({ tone: "error", title: "Couldn't copy", description: value }); }
      }} />
    </div>
  );
}

/** Deposit — side panel (Figma 🖥️ Transfers › Deposit — Side panel): amount, then the SEPA details to send it to. */
export function DepositModal({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const bank = d.account.banks[0], cash = d.portfolio.cash.total;
  const [amount, setAmount] = React.useState(num(d.transfers.depositExample.amount));
  const [step, setStep] = React.useState<"amount" | "method" | "details">("amount");
  const [method, setMethod] = React.useState<DepositMethod>("sepa");
  React.useEffect(() => { if (open) { setAmount(num(d.transfers.depositExample.amount)); setStep("amount"); setMethod("sepa"); } }, [open]);
  const v = parse(amount);
  const err = !(v > 0) ? "Enter an amount" : v < 1 ? "The minimum is €1.00" : null;
  const m = METHODS.find((x) => x.id === method)!;
  const fee = method === "card" ? Math.round(v * 1) / 100 : 0; // 1.0% on cards
  const arrival = method === "sepa" ? "Usually within 1 business day" : method === "wallet" ? "1–2 business days" : method === "openbanking" ? "In a few minutes" : "Instantly";
  const proceed = () => {
    if (method === "sepa") return setStep("details");
    onOpenChange(false);
    toast({ tone: "success", title: method === "card" ? `${eur(v)} added to your cash` : `${eur(v)} deposit started`,
      description: method === "card" ? `${eur(fee)} card fee charged. Cash is now ${eur(cash + v)}.` : `${m.name}: ${arrival.toLowerCase()}. Cash will then be ${eur(cash + v)}.` });
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={step === "details" ? "Send a SEPA transfer" : step === "method" ? "Deposit method" : "Deposit"}
      onBack={step === "method" ? () => setStep("amount") : undefined}
      subtitle={step === "details" ? `Send ${eur(v)} from ${bank.name} to these details. Use the reference so we can match it.` : step === "method" ? "Available methods depend on your currency. You're depositing euro (EUR)." : undefined}
      footer={step === "amount"
        ? <><Button variant="secondary" onClick={() => setStep("method")}>All methods</Button><Button disabled={!!err} onClick={proceed}>{method === "card" ? `Pay ${err ? "" : eur(v + fee)}` : method === "openbanking" ? `Continue to ${bank.name.split(" ")[0]}` : "Continue"}</Button></>
        : step === "method"
        ? <Button onClick={() => setStep("amount")}>Use {m.name.replace("Bank Transfer · ", "")}</Button>
        : <><Button variant="secondary" onClick={() => setStep("amount")}>Back</Button><Button onClick={() => {
            onOpenChange(false);
            toast({ tone: "success", title: `We'll add ${eur(v)} when it arrives`, description: `Usually within 1 business day. Cash will then be ${eur(cash + v)}.` });
          }}>I've sent it</Button></>}>
      {step === "method" ? (
        <MethodPicker value={method} onPick={setMethod} />
      ) : step === "amount" ? (
        <>
          <Method text={m.line} onChange={() => setStep("method")} />
          <Rows rows={[["From", method === "card" ? `Debit card in ${d.account.customer.name}'s name` : method === "wallet" ? "A payment account you link next" : <span key="b" className="inline-flex items-center gap-2"><Landmark size={14} className="text-icon-muted" aria-hidden />{bank.name} · {bank.iban}</span>]]} />
          <div className="flex flex-col gap-2">
            <Input label="AMOUNT" numeric inputMode="decimal" suffix="EUR" value={amount} onChange={(e) => setAmount(e.target.value)} error={err ?? undefined}
              caption={err ? undefined : `Cash balance: ${eur(cash)}`} onBlur={() => !err && setAmount(num(v))} />
            <Chips values={[["€100", 100], ["€250", 250], ["€500", 500], ["€1,000", 1000]]} onPick={(x) => setAmount(num(x))} />
          </div>
          <Rows rows={[["Fee", method === "card" ? (err ? "1.0%" : `${eur(fee)} · 1.0% card fee`) : `${eur(0)} · deposits are free`], ["You deposit", err ? "—" : eur(v)], ["Expected arrival", arrival], ["Cash after deposit", err ? "—" : eur(cash + v)]]} />
          <Alert tone="info">{method === "sepa" ? "Deposits must come from a bank account in your name. The next step shows the IBAN and reference to use." : method === "card" ? "Use a debit card issued in your name. Credit cards aren't accepted." : method === "openbanking" ? `You approve the payment in your ${bank.name} app; Viola never sees your bank login.` : "Link a payment account in your name first; it stays linked for next time."}</Alert>
        </>
      ) : (
        <>
          <div className="flex flex-col divide-y divide-border-subtle rounded-lg bg-bg-surface-subtle px-3">
            <Copy label="Beneficiary" value={sepa.beneficiary} />
            <Copy label="IBAN" value={sepa.iban} />
            <Copy label="BIC / SWIFT" value={sepa.bic} />
            <Copy label="Reference" value={sepa.reference} />
            <Copy label="Amount" value={eur(v)} />
          </div>
          <p className="text-caption-default text-text-secondary">1 business day or less in the EEA. No fee from Viola.</p>
        </>
      )}
    </Sheet>
  );
}

/** Withdraw — side panel (Figma 🖥️ Transfers › Withdraw — Side panel, then Withdraw — Review). */
/** Withdrawal methods, as in Figma 🖥️ Transfers › Withdraw (Select a withdrawal method). */
type WithdrawMethod = "sepa" | "wire" | "wallet";
const W_METHODS: { id: WithdrawMethod; name: string; line: string; desc: string; highlight: string }[] = [
  { id: "sepa", name: "SEPA Transfer", line: "SEPA transfer · same or next business day", desc: "Send euro to a bank account in the SEPA area.", highlight: "Two free withdrawals per calendar month, then €1.00" },
  { id: "wire", name: "Bank Wire (SWIFT)", line: "Bank wire (SWIFT) · same or next business day", desc: "Send funds internationally via SWIFT to a bank account in your name.", highlight: "Two free per month, then €8.00" },
  { id: "wallet", name: "Linked Wallet", line: "Linked wallet · next business day", desc: "Move funds to a payment account you have already linked to Viola.", highlight: "No payment account linked yet" },
];

/** Withdraw — side panel (Figma 🖥️ Transfers › Withdraw — Side panel): method, amount, then check and confirm. */
export function WithdrawModal({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const bank = d.account.banks[0], w = d.transfers.withdrawExample, cash = d.portfolio.cash.total;
  const [amount, setAmount] = React.useState(num(w.amount));
  const [step, setStep] = React.useState<"amount" | "review" | "method">("amount");
  const [method, setMethod] = React.useState<WithdrawMethod>("sepa");
  const wm = W_METHODS.find((x) => x.id === method)!;
  React.useEffect(() => { if (open) { setAmount(num(w.amount)); setStep("amount"); setMethod("sepa"); } }, [open, w.amount]);
  const v = parse(amount);
  const err = !(v > 0) ? "Enter an amount" : v > cash ? `More than your ${eur(cash)} available` : null;
  const rows: [string, React.ReactNode][] = [["Fee", method === "wire" ? `${eur(0)} · 1st of 2 free wires in June` : `${eur(w.fee)} · ${w.note}`], ["You receive", err ? "—" : eur(v)], ["Expected arrival", step === "review" ? "Fri 12 Jun or Mon 15 Jun 2026" : "Same or next business day"], ["Cash after withdrawal", err ? "—" : eur(cash - v)]];
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={step === "amount" ? "Withdraw" : step === "method" ? "Withdrawal method" : "Check and confirm"}
      onBack={step === "method" ? () => setStep("amount") : undefined}
      subtitle={step === "method" ? "Withdrawals leave in euro (EUR) to an account in your name." : undefined}
      footer={step === "method"
        ? <Button disabled={method === "wallet"} onClick={() => setStep("amount")}>Use {wm.name}</Button>
        : step === "amount"
        ? <><Button variant="secondary" onClick={() => setStep("method")}>All methods</Button><Button disabled={!!err} onClick={() => setStep("review")}>Review withdrawal</Button></>
        : <><Button variant="secondary" onClick={() => setStep("amount")}>Back</Button><Button onClick={() => {
            onOpenChange(false);
            toast({ tone: "success", title: `Withdrawal of ${eur(v)} on its way`, description: `To ${bank.name} ${bank.iban}, expected Fri 12 Jun or Mon 15 Jun 2026. Cash after ${eur(cash - v)}.` });
          }}>Withdraw {eur(v)}</Button></>}>
      {step === "method" ? (
        <div role="radiogroup" aria-label="Withdrawal method" className="flex flex-col gap-2">
          {W_METHODS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={method === x.id} onClick={() => setMethod(x.id)}
              className={cn("flex cursor-pointer flex-col gap-1 rounded-lg border px-4 py-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-accent-primary",
                method === x.id ? "border-accent-primary bg-accent-primary-subtle" : "border-border-default hover:bg-bg-hover")}>
              <span className="text-body-strong text-text-primary">{x.name}</span>
              <span className="text-caption-default text-text-secondary">{x.desc}</span>
              <span className="text-caption-medium text-text-muted">{x.highlight}</span>
            </button>
          ))}
          {method === "wallet" && <Alert tone="info">Link a payment account in your name in Settings first. Until then, withdraw with a SEPA transfer.</Alert>}
        </div>
      ) : <Method text={wm.line} onChange={step === "amount" ? () => setStep("method") : undefined} />}
      {step === "method" ? null : step === "amount" ? (
        <>
          <Rows rows={[["To", <span key="b" className="inline-flex items-center gap-2"><Landmark size={14} className="text-icon-muted" aria-hidden />{bank.name} · {bank.iban}</span>]]} />
          <div className="flex flex-col gap-2">
            <Input label="AMOUNT" numeric inputMode="decimal" suffix="EUR" value={amount} onChange={(e) => setAmount(e.target.value)} error={err ?? undefined}
              caption={err ? undefined : `Available: ${eur(cash)}`} onBlur={() => !err && setAmount(num(v))} />
            <Chips values={[["€100", 100], ["€250", 250], ["€500", 500], [`Max ${eur(cash)}`, cash]]} onPick={(x) => setAmount(num(x))} />
          </div>
          <Rows rows={rows} />
          <Alert tone="info">Withdrawals go only to bank accounts in your name. Sent before 15:00 CEST on a business day, they usually arrive the same day, typical not guaranteed.</Alert>
        </>
      ) : (
        <Rows rows={[["From", `Cash account · ${d.account.id}`], ["To", `${bank.name} · ${bank.iban}`], ["Account holder", d.account.customer.name], ["Amount", eur(v)], ...rows]} />
      )}
    </Sheet>
  );
}

export function W8benModal({ open, onOpenChange, onSigned }: { open: boolean; onOpenChange: (o: boolean) => void; onSigned: () => void }) {
  const c = d.account.customer;
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => { if (open) setOk(false); }, [open]);
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Sign the W-8BEN form"
      description="It tells the US tax authority you live in Portugal, so the treaty rate applies: 15% is withheld on US dividends instead of 30%. It's valid until 31 Dec 2029."
      footer={<><Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button><Button disabled={!ok} onClick={() => {
        onSigned(); onOpenChange(false);
        toast({ tone: "success", title: "W-8BEN signed", description: "From the next MSFT dividend (10 Sep 2026), 15% is withheld instead of 30%." });
      }}>Sign form</Button></>}>
      <Rows rows={[["Name", c.name], ["Country of tax residence", "Portugal"], ["Account", d.account.id], ["Treaty rate on US dividends", "15%"], ["Affects", "MSFT · USD 0.91 a share, quarterly"]]} />
      <Checkbox checked={ok} onCheckedChange={setOk}>I confirm I'm not a US person and these details are correct.</Checkbox>
    </Sheet>
  );
}

export function SignOutModal({ open, onOpenChange, onSignOut }: { open: boolean; onOpenChange: (o: boolean) => void; onSignOut: () => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} size="md" title="Sign out of Viola?"
      description="Orders, plans and alerts keep running while you're signed out."
      footer={<><Button variant="secondary" onClick={() => onOpenChange(false)}>Stay signed in</Button><Button iconLeft={LogOut} onClick={() => { onOpenChange(false); onSignOut(); }}>Sign out</Button></>} />
  );
}

/** Shown after signing out: the brand tile, a line and a way back in. */
export function SignedOut({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-bg-page p-6">
      <div className="flex w-full max-w-[400px] flex-col items-center gap-5 rounded-xl border border-border-default bg-bg-surface p-8 text-center">
        <span className="inline-flex size-[44px] items-center justify-center rounded-md bg-accent-primary-subtle text-accent-primary"><LogoMark size={16} /></span>
        <div className="flex flex-col gap-1">
          <h1 className="text-heading-page text-text-primary">You&apos;re signed out</h1>
          <p className="text-body-small-regular text-text-secondary">Sign in again to see your portfolio, {d.account.customer.name.split(" ")[0]}.</p>
        </div>
        <Button className="w-full" onClick={onSignIn}>Sign in</Button>
      </div>
    </div>
  );
}
