import { dataset as d, date, type ISODate } from "@/lib/dataset";

/** Recurring plans as the starter app keeps them in memory (edited, paused, skipped, cancelled or created). */
export type Frequency = "weekly" | "biweekly" | "monthly";
export type Plan = {
  ticker: string;
  fund: string;
  short: string;
  amount: number;
  frequency: Frequency;
  /** Day of the month (monthly). */
  day: number;
  status: "active" | "paused";
  started: ISODate | null;
  next: ISODate | null;
  /** The execution after the next one is skipped once ("skip next" moves next forward). */
  funding: "cash" | "debit";
  invested: number;
  shares: number;
  commission: number;
  paused?: { since: ISODate; reason: string };
  executions: (typeof d.planDetails)[number]["executions"];
  endDate?: ISODate | null;
};

export const initialPlans: Plan[] = d.planDetails.map((p) => ({ ...p, frequency: p.frequency as Frequency, status: p.status as Plan["status"], funding: p.funding as Plan["funding"] }));

export const freqLabel = (p: Pick<Plan, "frequency" | "day">) =>
  p.frequency === "monthly" ? `Monthly, on the ${ordinal(p.day)}` : p.frequency === "weekly" ? "Weekly" : "Every two weeks";
export const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
export const perMonth = (p: Pick<Plan, "amount" | "frequency">) => (p.frequency === "monthly" ? p.amount : p.frequency === "weekly" ? (p.amount * 52) / 12 : (p.amount * 26) / 12);

/** The execution date after `from` for this plan (monthly on `day`; weekly/biweekly from the start date). */
export function following(from: ISODate, p: Pick<Plan, "frequency" | "day">): ISODate {
  const dt = new Date(from + "T12:00:00Z");
  if (p.frequency === "monthly") dt.setUTCMonth(dt.getUTCMonth() + 1, p.day);
  else dt.setUTCDate(dt.getUTCDate() + (p.frequency === "weekly" ? 7 : 14));
  return dt.toISOString().slice(0, 10) as ISODate;
}
/** First execution on or after tomorrow (today is 12 Jun 2026). */
export function firstExecution(p: Pick<Plan, "frequency" | "day">): ISODate {
  if (p.frequency !== "monthly") return "2026-06-15"; // the next Monday
  const dt = new Date(Date.UTC(2026, 5, p.day, 12));
  if (dt <= new Date(Date.UTC(2026, 5, 12, 12))) dt.setUTCMonth(dt.getUTCMonth() + 1, p.day);
  return dt.toISOString().slice(0, 10) as ISODate;
}
export const short = (iso: ISODate) => date(iso).replace(/ \d{4}$/, "");
