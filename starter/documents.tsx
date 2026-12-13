"use client";

import { usePathname, useRouter } from "next/navigation";
import { TabBar } from "@/components/viola/tabs";
import { dataset as d } from "@/lib/dataset";
import { DetailHeader } from "./page";

/** Documents sections — Figma 🖥️ Documents: Statements · Transactions · Tax Documents · Agreements. */
const ITEMS = [["/documents", "Statements", "Statements and reports"], ["/documents/transactions", "Transactions", "Transaction history"], ["/documents/tax", "Tax Documents", "Tax documents"], ["/documents/agreements", "Agreements", "Agreements and disclosures"]] as const;

export function DocumentsHeader() {
  const path = usePathname(); const router = useRouter();
  const cur = [...ITEMS].reverse().find(([h]) => path === h || (h !== "/documents" && path.startsWith(h))) ?? ITEMS[0];
  return (
    <>
      <DetailHeader title="Documents" subtitle={`${cur[2]} · Account ${d.account.id}`} />
      <TabBar className="max-md:!order-1" aria-label="Document types" value={cur[0]} options={ITEMS.map(([v, label]) => ({ value: v, label }))} onValueChange={(v) => router.push(v)} />
    </>
  );
}

/** The Documents tab row alone (mobile pages bring their own header). */
export function DocumentsNav() {
  const path = usePathname(); const router = useRouter();
  const cur = [...ITEMS].reverse().find(([h]) => path === h || (h !== "/documents" && path.startsWith(h))) ?? ITEMS[0];
  return <TabBar className="max-md:!order-1" aria-label="Document types" value={cur[0]} options={ITEMS.map(([v, label]) => ({ value: v, label }))} onValueChange={(v) => router.push(v)} />;
}

/** Saves a small text file in place of a generated PDF/CSV (the starter has no document service). */
export function saveText(name: string, lines: string[], type = "text/plain") {
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}
