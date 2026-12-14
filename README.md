# Viola UI Code · Free

A free Next.js + Tailwind CSS v4 starter for fintech and AI products: a portfolio dashboard and an AI copilot, in light and dark, desktop and mobile.

Every screen reads one typed dataset, so the numbers add up everywhere. The total equals its holdings plus cash, today's P&L equals the sum of the rows, and the AI quotes the same figures as the table next to it.

This is the free version of [Viola UI Code](https://violaui.com), built from the free [Viola UI Fintech Dashboard Kit](https://www.figma.com/community/file/1693591396129990710) on Figma Community.

![Viola portfolio dashboard, light](docs/dashboard-light.png)
![Viola portfolio dashboard, dark](docs/dashboard-dark.png)

## Run it

You need Node 20.9 or newer.

```bash
git clone https://github.com/kseniyasavitsina-hub/viola-ui-free.git
cd viola-ui-free
npm install
npm run dev          # http://localhost:3000
```

Other checks:

```bash
npm run typecheck    # TypeScript, no errors
npm run reconcile    # every figure in lib/dataset.ts still adds up
npm run spacing      # finds spacing classes the theme doesn't define (they produce no CSS)
```

## What's inside

| Route | What's on it |
|---|---|
| `/dashboard` | Portfolio chart (Value / Performance against the S&P 500; 7D · MTD · YTD · 1Y · All), AI insights, holdings with row menus, cash by currency with a Convert to EUR modal, and a watchlist rail (Favorites and Cryptocurrencies) |
| `/assistant` | Ask Viola full page: an AI copilot that answers from the account's data, cites its sources and proposes trades you review before anything runs |
| Everywhere | Sidebar (⌘B to collapse), mobile nav under 768 px, ⌘K search, Ask Viola side panel, order ticket, deposit and withdraw panels, notifications, toasts, light and dark mode |
| Demo states | Funded, new-customer and cash-only accounts, and slow loading (skeletons). Open them from **Demo states** at the bottom of the sidebar |

| Folder | What it holds |
|---|---|
| `components/viola/` | 31 components (Button, Input, Select, Table, Tabs, Modal, Sheet, Sidebar, Menu, Toast, charts, AI panels and more), named and propped like the Figma components |
| `tokens/` | `tokens.css` (colour tokens, light and dark), `tailwind.v4.css` (the Tailwind theme: spacing, radius, type, shadows), `theme.css` (four values to rebrand) |
| `lib/dataset.ts` | The one account every screen reads: holdings, cash, orders, markets, AI proposal |
| `app/`, `starter/` | The starter app |
| `AGENTS.md` | Rules for Claude Code, Cursor and other coding agents working in this project |

## Six styles in the full version

The full [Viola UI Code](https://violaui.com) restyles the whole app with one setting: Original, Graphite, Onyx, Iris, Paper & Ink and Midnight. Each comes in light and dark, and each style draws its own hero chart. Every screen and figure stays the same.

![The Viola dashboard in six styles: Original, Graphite, Onyx, Iris, Paper & Ink and Midnight](docs/styles.png)

This free version ships the Original style. To rebrand it, change the four values in `tokens/theme.css`.

## Free and full version

Links to screens that aren't in the free version open a page that says what the screen holds, so every link and menu item still goes somewhere.

| | Free | [Viola UI Code](https://violaui.com) |
|---|---|---|
| Portfolio dashboard, Ask Viola, side panels | ✓ | ✓ |
| Light and dark, desktop and mobile | ✓ | ✓ |
| Portfolio tabs: Performance, Balances, Income, Recurring, News, Insights | | ✓ |
| Markets, Trade, fund pages, Transfers, Documents, Settings | | ✓ |
| Sign in, sign up, two-step verification, onboarding | | ✓ |
| Error, offline, stale-data, session-expired and verification states | | ✓ |
| Five more styles (Graphite, Onyx, Iris, Paper & Ink, Midnight), light and dark | | ✓ |
| Dashboard examples | | ✓ |
| Licence | MIT | Viola UI Code licence |

## Use the components in your own app

Works in any Next.js (App Router) or React app with Tailwind CSS v4.

1. Copy `components/viola/`, `lib/cn.ts` and `tokens/` into your project.
2. Add the path alias to `tsconfig.json`: `"paths": { "@/*": ["./*"] }` (or change the `@/lib/cn` imports).
3. Install the dependencies: `npm install clsx lucide-react`.
4. In your global CSS, after `@import "tailwindcss";`, add `@import "../tokens/tailwind.v4.css";`.
5. Load a font and point `--font-family` at it (this project uses Geist through `next/font`; see `app/globals.css`).
6. Dark mode: put the `dark` class on any parent (`<html class="dark">` for the whole app).

Components take every colour, size and radius from the tokens. Style your own screens with the same classes (`bg-bg-surface`, `text-text-secondary`, `text-body-small`, `rounded-[12px]`…), and dark mode and a rebrand follow.

The token theme replaces Tailwind's spacing scale with the kit's steps (`1`–`6`, `8`, `12`, plus `0`). Other steps such as `h-10` or `gap-1.5` produce no CSS; use a px value (`h-[40px]`).

## Rules the starter follows

- Euro only, with the minus sign (−) for negatives and dates like `12 Jun 2026`.
- Green and red are for profit and loss only. Errors, statuses and charts never use them.
- AI is labelled "AI-generated", names its sources, can be dismissed, and never acts without approval. It never gives investment or tax advice.

## Before you build a real app on this

The starter runs without a back end, so a few things that belong on a server are faked in the browser. They're marked "demo only" in the code:

- **Permissions** aren't checked anywhere: the demo lets anyone trade, deposit and withdraw. Check verification and permissions on your server for every order, transfer and account request.
- **Account data** comes from a fixture (`lib/dataset.ts`), not an API.
- **Personal data** never belongs in browser storage. Send it to your server.

See "Security" in `AGENTS.md`.

## License

MIT, see `LICENSE`. Geist (SIL Open Font License 1.1), Lucide icons (ISC) and other dependencies keep their own licences.

Made by [Viola UI](https://violaui.com).
