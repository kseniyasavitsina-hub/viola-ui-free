"use client";

import { Sheet } from "@/components/viola/sheet";
import { Button } from "@/components/viola/button";
import { toast } from "@/components/viola/toast";
import { dataset as d, eur, num } from "@/lib/dataset";

/** Convert USD cash to EUR at today's rate (1 USD = €0.9180), no fee. Opened from Dashboard and Balances. */
export function ConvertCashModal({ open, onOpenChange, onConvert }: { open: boolean; onOpenChange: (o: boolean) => void; onConvert: () => void }) {
  const c = d.portfolio.cash;
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Convert USD to EUR"
      description={`Moves all your US dollar cash into euros at today's rate. Rates from ${d.asOf.prices}, ${d.asOf.label}.`}
      footer={<>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
        <Button onClick={() => { onConvert(); onOpenChange(false); toast({ tone: "success", title: "Cash converted", description: `USD ${num(c.usd)} → ${eur(c.usdInEur)}. EUR cash is now ${eur(c.total)}.` }); }}>Convert {eur(c.usdInEur)}</Button>
      </>}>
      <dl className="flex flex-col divide-y divide-border-subtle rounded-lg border border-border-default">
        {[
          ["You convert", `USD ${num(c.usd)}`],
          ["Rate", `1 USD = €${c.usdEurRate.toFixed(4)}`],
          ["Fee", eur(c.fxFee)],
          ["You get", eur(c.usdInEur)],
          ["EUR cash after", eur(c.total)],
        ].map(([k, v], i) => (
          <div key={k} className="flex items-center justify-between px-3 py-[10px]">
            <dt className="text-body-small-regular text-text-secondary">{k}</dt>
            <dd className={i === 3 ? "text-number-emphasis tnum text-text-primary" : "text-number-table tnum text-text-primary"}>{v}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}
