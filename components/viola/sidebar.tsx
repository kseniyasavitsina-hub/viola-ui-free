"use client";

import * as React from "react";
import { ChevronsUpDown, LogOut, Moon, Search, Sun, type LucideIcon } from "lucide-react";
import { Tooltip } from "./tooltip";
import { Menu, type MenuEntry } from "./menu";
import { cn } from "@/lib/cn";
import { LogoMark } from "./logo-mark";
import { Avatar } from "./avatar";

/**
 * sidebar + sidebar/item — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): sidebar 97:242 (2) · sidebar/item 96:163 (6)
 *
 * Figma: 📊 Sidebar › sidebar (mode=expanded|collapsed), sidebar/item (state=default|hover|active × mode)
 *   sidebar: 260 px (collapsed 72), bg/sidebar, 1 px border/default on the right, 24 px padding (collapsed 24/14)
 *   top: logo/mark · search (input md look, opens ⌘K; collapsed = a sidebar/item) · nav, 24 px apart
 *   bottom: account widget (number/large total, number/table change) · user row with avatar md (32)
 *   item expanded: 44 px, 12 px side padding, 12 px gap, r8, icon 16 + body/default in text/nav-inactive
 *        hover bg/hover · active accent/primary-subtle + body/strong accent/primary
 *   item collapsed: 44 × 44 square, icon only, r8
 *
 * One active item at a time. Money in the account widget uses tabular figures.
 */

export type SidebarItem = { value: string; label: string; icon: LucideIcon; href?: string; /** A count shown after the label (a dot on the icon when collapsed), e.g. unread notifications. */ badge?: number };

export type SidebarProps = {
  items: SidebarItem[];
  value: string;
  onValueChange?: (value: string) => void;
  collapsed?: boolean;
  /** Makes the logo tile a toggle: click it to collapse or expand. */
  onCollapsedChange?: (collapsed: boolean) => void;
  onSearch?: () => void;
  account?: { id: string; total: string; change: string; changeTone?: "positive" | "negative" | "neutral" };
  user?: { name: string; email: string; initials: string };
  onSignOut?: () => void;
  /** Light/dark switch in the user row (not in the Figma frame; added for the starter app). */
  theme?: { dark: boolean; onToggle: () => void };
  /** Extra small buttons in the user row, before the theme switch (the starter's demo-state menu). */
  extra?: React.ReactNode;
  /** Makes the whole user row a menu (Profile & settings, Dark mode, Sign out…). Replaces the row's small buttons. */
  userMenu?: MenuEntry[];
  /** Look switcher shown above the account card: one small preview tile per style (page colour, border, accent icon). */
  styles?: { items: { id: string; name: string; icon: LucideIcon; swatch: string[]; description?: string }[]; value: string; onChange: (id: string) => void };
  /** Shown at the end of the style row (the starter's Demo menu). */
  stylesTrailing?: React.ReactNode;
  className?: string;
};

const smallBtn = "inline-flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-md text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary";

export function Sidebar({ items, value, onValueChange, collapsed, onCollapsedChange, onSearch, account, user, onSignOut, theme, extra, userMenu, styles, stylesTrailing, className }: SidebarProps) {
  return (
    <aside
      data-sidebar=""
      className={cn(
        "flex h-full shrink-0 flex-col justify-between overflow-hidden border-r border-border-default bg-bg-sidebar py-6 transition-[width,padding] duration-200 motion-reduce:transition-none",
        collapsed ? "w-[72px] px-[14px]" : "w-[260px] px-6",
        className,
      )}
    >
      <div className={cn("flex flex-col", collapsed ? "gap-5" : "gap-6")}>
        <div className="flex items-center gap-[10px]">
          {onCollapsedChange ? (
            // the logo tile itself toggles the sidebar
            <button type="button" onClick={() => onCollapsedChange(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed}
              title={`${collapsed ? "Expand" : "Collapse"} sidebar (⌘B)`}
              className="inline-flex size-[44px] shrink-0 cursor-pointer items-center justify-center rounded-md bg-accent-primary-subtle text-accent-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary">
              <LogoMark size={16} />
            </button>
          ) : (
            <span className="inline-flex size-[44px] shrink-0 items-center justify-center rounded-md bg-accent-primary-subtle text-accent-primary">
              <LogoMark size={16} />
            </span>
          )}
          {!collapsed && (
            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <span className="text-title-brand text-text-primary">Viola</span>
              <span className="whitespace-nowrap text-caption-medium uppercase text-text-muted">Trading platform</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onSearch}
          aria-label={collapsed ? "Search (⌘K)" : undefined}
          className={cn(
            "flex items-center text-text-muted outline-none transition-colors hover:bg-bg-hover",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary",
            collapsed ? "size-[44px] justify-center rounded-md" : "h-control gap-2 rounded-lg border border-border-default bg-bg-surface px-3",
          )}
        >
          <Search size={16} className="shrink-0 text-icon-muted" aria-hidden />
          {!collapsed && (
            <>
              <span className="flex-1 text-left text-body-small-regular">Search</span>
              <kbd className="font-[inherit] text-body-small-regular text-text-muted">⌘K</kbd>
            </>
          )}
        </button>

        <nav aria-label="Main">
          <ul className="flex flex-col gap-1">
            {items.map((it) => {
              const active = it.value === value;
              const Icon = it.icon;
              const cls = cn(
                "flex items-center outline-none transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-primary",
                collapsed ? "size-[44px] justify-center rounded-md" : "h-[44px] gap-3 rounded-md px-3",
                active ? "bg-accent-primary-subtle text-accent-primary" : "text-text-nav-inactive hover:bg-bg-hover",
              );
              const content = (
                <>
                  <span className="relative inline-flex">
                    <Icon size={16} className={active ? "text-accent-primary" : "text-icon-muted"} aria-hidden />
                    {collapsed && !!it.badge && <span className="absolute -right-1 -top-1 size-[7px] rounded-full bg-accent-primary ring-2 ring-bg-sidebar" aria-hidden />}
                  </span>
                  {!collapsed && <span className={cn("flex-1", active ? "text-body-strong" : "text-body-default")}>{it.label}</span>}
                  {!collapsed && !!it.badge && <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full border border-accent-primary-border bg-accent-primary-subtle px-[6px] text-caption-medium tnum text-accent-primary">{it.badge}</span>}
                  {!!it.badge && <span className="sr-only">, {it.badge} unread</span>}
                </>
              );
              return (
                <li key={it.value}>
                  {it.href ? (
                    <a href={it.href} aria-current={active ? "page" : undefined} aria-label={collapsed ? it.label : undefined} title={collapsed ? it.label : undefined} className={cls} onClick={() => onValueChange?.(it.value)}>{content}</a>
                  ) : (
                    <button type="button" aria-current={active ? "page" : undefined} aria-label={collapsed ? it.label : undefined} title={collapsed ? it.label : undefined} className={cn(cls, !collapsed && "w-full", "text-left")} onClick={() => onValueChange?.(it.value)}>{content}</button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-6">
        {account && !collapsed && (
          <div className="flex flex-col gap-[6px] rounded-md border border-border-default bg-bg-surface-subtle p-3">
            <span className="text-caption-medium text-text-muted">{account.id}</span>
            <span className="text-number-large tnum text-text-primary">{account.total}</span>
            <span
              className={cn(
                "text-number-table tnum",
                account.changeTone === "negative" ? "text-semantic-negative" : account.changeTone === "neutral" ? "text-text-muted" : "text-semantic-positive",
              )}
            >
              {account.change}
            </span>
          </div>
        )}
        {user && userMenu && (
          <div className={cn("flex border-t border-border-subtle pt-3", collapsed ? "flex-col items-center gap-2" : "items-center gap-2")}>
            <Menu block align="start" width={232} items={userMenu} trigger={(t) => (
              <button type="button" aria-label={`Account menu, ${user.name}`} {...t}
                className={cn("flex w-full items-center rounded-lg text-left outline-none hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-accent-primary", collapsed ? "justify-center p-1" : "gap-[10px] px-1 py-1")}>
                <Avatar size="md" initials={user.initials} />
                {!collapsed && (
                  <>
                    <span className="flex min-w-0 flex-1 flex-col gap-px">
                      <span className="truncate text-body-small text-text-primary">{user.name}</span>
                      <span className="truncate text-caption-medium text-text-muted">{user.email}</span>
                    </span>
                    <ChevronsUpDown size={14} className="shrink-0 text-icon-muted" aria-hidden />
                  </>
                )}
              </button>
            )} />
            {theme && (
              <button type="button" aria-label={theme.dark ? "Switch to light mode" : "Switch to dark mode"} title={theme.dark ? "Light mode" : "Dark mode"} onClick={theme.onToggle}
                className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-icon-muted outline-none hover:bg-bg-hover hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-primary">
                {theme.dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
              </button>
            )}
          </div>
        )}
        {user && !userMenu && (
          <div className={cn("flex items-center border-t border-border-subtle pt-4", collapsed ? "flex-col gap-3" : "gap-[10px]")}>
            <Avatar size="md" initials={user.initials} />
            {collapsed && extra}
            {collapsed && theme && (
              <Tooltip content={theme.dark ? "Light mode" : "Dark mode"} position={collapsed ? "right" : "top"}><button type="button" aria-label={theme.dark ? "Switch to light mode" : "Switch to dark mode"} onClick={theme.onToggle} className={smallBtn}>
                {theme.dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
              </button></Tooltip>
            )}
            {collapsed && onSignOut && <Tooltip content="Sign out" position={collapsed ? "right" : "top"}><button type="button" aria-label="Sign out" onClick={onSignOut} className={smallBtn}><LogOut size={16} aria-hidden /></button></Tooltip>}
            {!collapsed && (
              <>
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="truncate text-body-small text-text-primary">{user.name}</span>
                  <span className="truncate text-caption-medium text-text-muted">{user.email}</span>
                </span>
                {extra}
                {theme && (
                  <Tooltip content={theme.dark ? "Light mode" : "Dark mode"} position={collapsed ? "right" : "top"}><button type="button" aria-label={theme.dark ? "Switch to light mode" : "Switch to dark mode"} onClick={theme.onToggle} className={smallBtn}>
                    {theme.dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
                  </button></Tooltip>
                )}
                <Tooltip content="Sign out" position={collapsed ? "right" : "top"}><button type="button" aria-label="Sign out" onClick={onSignOut} className={smallBtn}>
                  <LogOut size={16} aria-hidden />
                </button></Tooltip>
              </>
            )}
          </div>
        )}
        {(styles || stylesTrailing) && (
          <div className={cn("flex border-t border-border-subtle pt-4", collapsed ? "flex-col items-center gap-2" : "flex-col gap-4")}>
            {styles && !collapsed && (
              <div role="radiogroup" aria-label="Style" className="flex w-full items-center justify-between">
                {styles.items.map((st) => {
                  const on = st.id === styles.value;
                  return (
                    <Tooltip key={st.id} content={st.name}>
                      <button type="button" role="radio" aria-checked={on} aria-label={`Style: ${st.name}`} onClick={() => !on && styles.onChange(st.id)}
                        className={cn(smallBtn, on && "bg-accent-primary-subtle text-accent-primary hover:bg-accent-primary-subtle hover:text-accent-primary")}>
                        <st.icon size={16} aria-hidden />
                      </button>
                    </Tooltip>
                  );
                })}
              </div>
            )}
            {stylesTrailing && (collapsed ? stylesTrailing : <div className="-mt-px flex border-t border-border-subtle pt-4">{stylesTrailing}</div>)}
          </div>
        )}
      </div>
    </aside>
  );
}
