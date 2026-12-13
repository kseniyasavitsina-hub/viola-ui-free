import * as React from "react";

/**
 * flag/<country> — Viola UI. Figma: 🧱 Flags (22 × 16). Six of the 186 here (EU, USA, Japan, UK, China, Canada), drawn simply; add the ones you need.
 */
export type FlagCountry = "european-union" | "usa" | "japan" | "uk" | "china" | "canada";
const NAMES: Record<FlagCountry, string> = { "european-union": "European Union", usa: "United States", japan: "Japan", uk: "United Kingdom", china: "China", canada: "Canada" };
const edge = <rect width="21.5" height="15.5" x="0.25" y="0.25" rx="1.75" fill="none" stroke="#0F172A" strokeOpacity="0.12" strokeWidth="0.5" />;

export function Flag({ country, className }: { country: FlagCountry; className?: string }) {
  const box = (children: React.ReactNode) => (
    <svg width="22" height="16" viewBox="0 0 22 16" role="img" aria-label={NAMES[country]} className={className}>
      <clipPath id={`flag-${country}`}><rect width="22" height="16" rx="2" /></clipPath>
      <g clipPath={`url(#flag-${country})`}>{children}</g>{edge}
    </svg>
  );
  if (country === "japan") return box(<><rect width="22" height="16" fill="#FFFFFF" /><circle cx="11" cy="8" r="4.2" fill="#BC002D" /></>);
  if (country === "china") return box(<><rect width="22" height="16" fill="#DE2910" /><path d="M4.5 2.3l.7 2.1h2.2l-1.8 1.3.7 2.1-1.8-1.3-1.8 1.3.7-2.1-1.8-1.3h2.2z" fill="#FFDE00" />{[[9, 1.8], [10.6, 3.6], [10.6, 6], [9, 7.6]].map(([cx, cy]) => <circle key={cx + "-" + cy} cx={cx} cy={cy} r="0.7" fill="#FFDE00" />)}</>);
  if (country === "canada") return box(<><rect width="22" height="16" fill="#FFFFFF" /><rect width="5.5" height="16" fill="#D52B1E" /><rect x="16.5" width="5.5" height="16" fill="#D52B1E" /><path d="M11 3.2l1 2 1.4-.6-.5 3.2 1.3-1 .4 1-1.8 1.4.4 1.2H11.4v2.2h-.8V10.4H8.8l.4-1.2-1.8-1.4.4-1 1.3 1-.5-3.2 1.4.6z" fill="#D52B1E" /></>);
  if (country === "uk") return box(<><rect width="22" height="16" fill="#012169" /><path d="M0 0L22 16M22 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" /><path d="M0 0L22 16M22 0L0 16" stroke="#C8102E" strokeWidth="1.2" /><path d="M11 0v16M0 8h22" stroke="#FFFFFF" strokeWidth="4.4" /><path d="M11 0v16M0 8h22" stroke="#C8102E" strokeWidth="2.4" /></>);
  if (country === "european-union")
    return (
      <svg width="22" height="16" viewBox="0 0 22 16" role="img" aria-label="European Union" className={className}>
        <rect width="22" height="16" rx="2" fill="#1E40AF" />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={(11 + 4.6 * Math.cos(a)).toFixed(2)} cy={(8 + 4.6 * Math.sin(a)).toFixed(2)} r="0.8" fill="#FACC15" />; })}
      </svg>
    );
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" role="img" aria-label="United States" className={className}>
      <rect width="22" height="16" rx="2" fill="#FFFFFF" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} y={i * 2.3} width="22" height="1.15" fill="#B91C1C" />)}
      <rect width="10" height="8.05" fill="#1E3A8A" />
      <rect width="21.5" height="15.5" x="0.25" y="0.25" rx="1.75" fill="none" stroke="#0F172A" strokeOpacity="0.12" strokeWidth="0.5" />
    </svg>
  );
}
