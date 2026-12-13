<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md: Viola UI Code (free version)

Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript strict. The UI comes from `components/viola/`
and the tokens in `tokens/`. Every figure on screen comes from `lib/dataset.ts`.

## Build with the components

- Use the components in `components/viola/` before writing your own. The README's "Figma → code" table lists
  them all (Button, Input, Select, Table, Modal, Sidebar, PortfolioChartCard, AI panels and more).
- Import each from its file: `import { Button } from "@/components/viola/button"`.
- Props follow the Viola UI Figma file: a Figma variant is a prop. `type` becomes `variant`
  (`<Button variant="secondary" size="sm">`), because HTML reserves `type`.
- Each component file starts with the Figma node IDs it was built from (the Viola UI Figma file).
  With the Figma MCP, read that node before changing the component.
- Icons come from `lucide-react` (16 px in controls, 14 in sm). Add no other icon library.
- Components with state (menus, modals, tabs) are client components; keep pages as server components where you can.

## Style with tokens

- Colours are token classes only: `bg-bg-surface`, `bg-bg-page`, `text-text-primary`, `text-text-secondary`,
  `text-text-muted`, `border-border-default`, `bg-accent-primary`, `text-semantic-positive`… No hex values,
  no Tailwind palette colours (`gray-500`, `green-600`), no `bg-white` or `text-black`.
- Type is a text style class: `text-body-small`, `text-body-emphasis`, `text-title-card`, `text-heading-page`,
  `text-caption-medium`. Money and quantities use `text-number-table`, `text-number-large` or
  `text-number-emphasis` (tabular figures). Never a raw `text-[13px]` or `font-semibold` on its own.
- Spacing uses the kit's steps (`1`–`6`, `8`, `12`, `0`). Other Tailwind steps (`h-10`, `gap-1.5`) produce no CSS:
  write the px value (`h-[40px]`).
- Radius: `rounded-[8px]` controls, `rounded-[10px]` fields and menus, `rounded-[12px]` cards and modals.
- Shadows: `shadow-floating` for floating panels (menus, popovers, modals, toasts); `shadow-control` only for the
  toggle knob. Cards have a 1 px border and no shadow.
- Dark mode is the `dark` class on a parent. Never branch on the colour scheme in JS; the tokens switch.
- To rebrand, change the four values in `tokens/theme.css`. Never edit `tokens.css`.

## Data and copy

- One account: Ana Martins, Viola Account V-2841-07, today 12 Jun 2026. Read figures from `lib/dataset.ts`;
  never type a number into a page. If you add a figure, add it to the dataset and run `npm run reconcile`.
- Euro only: `€48,203.11`. Format with the helpers in `lib/dataset.ts` (`eur`, `pct`, `signed`, `date`).
  Negative numbers use the minus sign (−), not a hyphen. Dates read `12 Jun 2026`.
- Green (`semantic-positive`) and red (`semantic-negative`) are for P&L only: money that moved. Errors use
  `semantic-error`; statuses, badges, charts and allocations never use green or red.
- Chart lines: `chart-line-portfolio` and `chart-line-benchmark`, never green or red.

## AI surfaces

Every AI component makes the four rules required props; keep them when you add your own:

1. Labelled: the AI icon and "AI-generated" (`label`).
2. Sourced: a source line saying where the claims come from (`source`).
3. Dismissible: a visible close control (`onDismiss`); AI is never the only way to do a task.
4. Reversible: nothing runs until the customer approves (`onApprove`). Never investment or tax advice.

Figures an AI surface quotes must match the rest of the screen: pass them from the dataset.

## Accessibility

- Every control without visible text has an `aria-label` (icon-only buttons, toggles, row menus).
- Tables have a `caption` (shown to screen readers). Keep keyboard support: menus, selects, tabs and
  segmented controls already handle arrow keys, Enter and Escape.
- Never remove the focus ring.

## Security

This is a front-end starter: everything the demo needs lives in the browser. Two patterns here are demo-only — don't ship them:

- **Personal data never goes in browser storage.** In a real app, send personal details to your server over HTTPS and keep nothing personal in `localStorage` or `sessionStorage` — any script running on the page can read them. What this starter keeps in `localStorage` is UI only: theme, sidebar, chat width, demo account variant, notification preferences.
- **Permissions are decided on the server.** Whether an account is verified — and so whether trading and withdrawals are unlocked — comes from a demo switch in `localStorage` (`viola-kyc`, set from the Demo menu). Anyone can change it in the browser. The UI may hide or lock a button, but your server must check verification, limits and ownership on every request that places an order, moves money or reads account data, and must never trust a flag the browser sends.
- The same goes for the account figures: the dataset in `lib/dataset.ts` is a fixture. Real balances, orders and statements come from your back end.

## Check your work

- `npm run typecheck` passes with no errors.
- `npm run reconcile` says everything reconciles.
- `npm run spacing` finds no off-scale spacing classes (they produce no CSS).
- `npm run dev`, open the page in light and dark (`?theme=dark`) and at 390 px wide: no console errors,
  no horizontal scroll.
