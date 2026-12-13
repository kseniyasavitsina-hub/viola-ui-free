"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/viola/button";
import { Input } from "@/components/viola/input";
import { Select } from "@/components/viola/select";
import { Sheet } from "@/components/viola/sheet";
import { TabBar } from "@/components/viola/tabs";
import { toast } from "@/components/viola/toast";
import { Toggle } from "@/components/viola/toggle";
import { cn } from "@/lib/cn";

/** Settings sections (Figma 🖥️ Settings), one route each. */
const ITEMS = [["/settings", "Profile"], ["/settings/security", "Security"], ["/settings/funding", "Funding"], ["/settings/statements", "Statements"], ["/settings/preferences", "Preferences"], ["/settings/activity", "Activity log"]] as const;

export function SettingsTabs() {
  const router = useRouter(), path = usePathname();
  const current = [...ITEMS].reverse().find(([h]) => path === h || (h !== "/settings" && path.startsWith(h)))?.[0] ?? "/settings";
  return <TabBar className="max-md:!order-1" aria-label="Settings sections" value={current} options={ITEMS.map(([v, label]) => ({ value: v, label }))} onValueChange={(v) => router.push(v)} />;
}

/**
 * A settings row that opens a side panel: a label in link colour (it's clickable), its current value on the right,
 * and a small editor in the panel — text, choice, toggle or read-only info. Saving shows the new value in the row.
 */
export type SettingRow = {
  label: string; value?: string; plain?: boolean; description: string;
  /** A row that opens another page instead of a side panel. */
  href?: string;
  edit?: { kind: "text"; placeholder?: string } | { kind: "select"; options: string[] } | { kind: "toggle"; on: string; off: string } | { kind: "info"; lines: [string, string][] };
};
export function SettingRows({ rows }: { rows: SettingRow[] }) {
  const [values, setValues] = React.useState<Record<string, string | undefined>>(() => Object.fromEntries(rows.map((r) => [r.label, r.value])));
  const [open, setOpen] = React.useState<SettingRow | null>(null);
  const [draft, setDraft] = React.useState("");
  const start = (r: SettingRow) => { setOpen(r); setDraft(values[r.label] ?? (r.edit?.kind === "toggle" ? r.edit.off : "")); };
  return (
    <>
      <ul className="-mx-5 flex flex-col divide-y divide-border-subtle">
        {rows.map((r) => (
          <li key={r.label}>
            {r.href ? (
              <Link href={r.href} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-body-small outline-none hover:bg-bg-hover focus-visible:bg-bg-hover">
                <span className="text-label-default text-text-link">{r.label}</span>
                <span className="flex items-center gap-1 text-text-primary">{r.value}<ChevronRight size={16} className="text-icon-muted" aria-hidden /></span>
              </Link>
            ) : r.plain ? (
              <div className="flex items-center justify-between gap-3 px-5 py-3 text-body-small"><span className="text-label-strong text-text-primary">{r.label}</span><span className="text-text-primary">{values[r.label]}</span></div>
            ) : (
              <button type="button" onClick={() => start(r)} className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left text-body-small outline-none hover:bg-bg-hover focus-visible:bg-bg-hover">
                <span className="text-label-default text-text-link">{r.label}</span>
                {values[r.label] ? <span className="text-text-primary">{values[r.label]}</span> : <ChevronRight size={16} className="text-icon-muted" aria-hidden />}
              </button>
            )}
          </li>
        ))}
      </ul>
      {open && (
        <Sheet open onOpenChange={(o) => !o && setOpen(null)} title={open.label} description={open.description}
          footer={open.edit && open.edit.kind !== "info"
            ? <><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={open.edit.kind === "text" && !draft.trim()} onClick={() => { setValues((v) => ({ ...v, [open.label]: open.edit?.kind === "text" && !open.value ? undefined : draft })); setOpen(null); toast({ tone: "success", title: `${open.label} saved`, description: draft }); }}>Save</Button></>
            : <Button variant="secondary" onClick={() => setOpen(null)}>Done</Button>}>
          {open.edit?.kind === "text" && <Input label={open.label.toUpperCase()} placeholder={open.edit.placeholder} value={draft} onChange={(e) => setDraft(e.target.value)} />}
          {open.edit?.kind === "select" && <Select label={open.label.toUpperCase()} value={draft || open.edit.options[0]} onValueChange={setDraft} options={open.edit.options.map((o) => ({ value: o, label: o }))} />}
          {open.edit?.kind === "toggle" && (() => { const e = open.edit; return <div className="flex items-center justify-between gap-3 rounded-lg border border-border-default px-4 py-3"><span className="text-label-strong text-text-primary">{draft === e.on ? e.on : e.off}</span><Toggle checked={draft === e.on} aria-label={open.label} onCheckedChange={(v) => setDraft(v ? e.on : e.off)} /></div>; })()}
          {open.edit?.kind === "info" && <dl className="flex flex-col divide-y divide-border-subtle">{open.edit.lines.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-[10px] text-body-small"><dt className="text-text-secondary">{k}</dt><dd className="text-right text-text-primary">{v}</dd></div>)}</dl>}
        </Sheet>
      )}
    </>
  );
}

export function Kv({ rows, className }: { rows: [string, React.ReactNode][]; className?: string }) {
  return <dl className={cn("flex flex-col", className)}>{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[180px_1fr] items-center gap-3 py-2 text-body-small"><dt className="text-caption-medium uppercase text-text-muted">{k}</dt><dd className="text-text-primary">{v}</dd></div>)}</dl>;
}
