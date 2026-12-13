/** Screens that exist in the full Viola UI Code but not in this free version, by route. */
export const SCREENS: { prefix: string; name: string; what: string }[] = [
  { prefix: "/dashboard/performance", name: "Performance", what: "1Y return against the S&P 500, best month, max drawdown, allocation, contribution and monthly returns." },
  { prefix: "/dashboard/balances", name: "Balances", what: "Net liquidation, buying power and cash by currency, with Convert Currency." },
  { prefix: "/dashboard/income", name: "Income", what: "Received and projected income, upcoming dividends and withholding tax." },
  { prefix: "/dashboard/recurring", name: "Recurring", what: "Recurring investment plans you can edit, pause, skip or cancel, and a three-step New plan flow." },
  { prefix: "/dashboard/news", name: "Portfolio News", what: "AI News Trends and news cards for the instruments you hold." },
  { prefix: "/dashboard/insights", name: "Insights", what: "Filterable AI insights with \"Why am I seeing this?\" and the weekly report." },
  { prefix: "/markets", name: "Markets", what: "Overview, movers, screener, watchlists and price alerts, with instrument pages." },
  { prefix: "/trade", name: "Trade", what: "A full trade screen and order history with order details." },
  { prefix: "/fund", name: "Fund pages", what: "Overview, your position with tax lots, fundamentals, holdings, performance, news and compare." },
  { prefix: "/transfers", name: "Transfers", what: "Transfers overview, deposit, withdraw and transfer history." },
  { prefix: "/documents", name: "Documents", what: "Statements, transactions, tax documents with the W-8BEN form, and agreements." },
  { prefix: "/settings", name: "Settings", what: "Profile, security, preferences, funding, statements, activity and verification." },
  { prefix: "/search", name: "Search", what: "Search results across instruments, pages and documents." },
  { prefix: "/sign-in", name: "Sign in", what: "Sign in, sign up, two-step verification and password reset, in two layouts." },
  { prefix: "/sign-up", name: "Create an account", what: "Sign up, email verification and the onboarding flow." },
  { prefix: "/onboarding", name: "Onboarding", what: "Personal details, employment, the investor questionnaire and review." },
];

export function fullVersionScreen(path: string) {
  return SCREENS.find((s) => path === s.prefix || path.startsWith(`${s.prefix}/`) || path.startsWith(`${s.prefix}?`)) ?? null;
}

