"use client";

import * as React from "react";
import { Check, ChevronDown, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { FieldCaption, FieldLabel, fieldBox, useFieldIds, type FieldSize } from "./field";

/**
 * select, select/menu, select/option — Viola UI
 * Figma nodes (UI Kit file read 7 Dec 2026): select 149:988 (24) · select/menu 163:1450 · select/option 163:751 (4)
 *
 * Figma: 🧩 Select
 *   select        size=md|sm · type=single|multi · state=default|hover|pressed|filled|disabled|error
 *   select/menu   floating panel under the field: bg/surface, 1 px border, r10, 6 px top/bottom, rows edge to edge, shadow/floating, max 280 px then scrolls
 *   select/option state=default|hover|selected|disabled · 34 px · label (body/small) + meta (caption/medium) + check
 *
 * Code:
 *   <Select options value onValueChange />                 type=single
 *   <Select multiple options value={[]} onValueChange />   type=multi (chosen values shown as tags)
 *
 * Keyboard: Enter / Space / ArrowDown open; arrows move; Enter or Space picks; Escape and Tab close.
 */

const MENU_MAX = 280;

export type SelectOption = {
  value: string;
  label: string;
  /** Right-aligned secondary text, e.g. a balance. */
  meta?: React.ReactNode;
  disabled?: boolean;
};

type Base = {
  options: SelectOption[];
  size?: FieldSize;
  label?: React.ReactNode;
  caption?: React.ReactNode;
  error?: boolean | string;
  placeholder?: string;
  disabled?: boolean;
  iconLeft?: LucideIcon;
  id?: string;
  className?: string;
  /** Docs only: force the hover look, or keep the menu open. */
  forceState?: "hover" | "open";
  /** Accessible name when there's no visible label. */
  "aria-label"?: string;
};

type Single = Base & { multiple?: false; value: string | null; onValueChange: (value: string) => void };
type Multi = Base & { multiple: true; value: string[]; onValueChange: (value: string[]) => void };
export type SelectProps = Single | Multi;

export function Select(props: SelectProps) {
  const { options, size = "md", label, caption, error, placeholder = "Select", disabled, iconLeft: IconLeft, id, className, forceState } = props;
  const ariaLabel = props["aria-label"];
  const { inputId, labelId, captionId } = useFieldIds(id);
  const listId = `${inputId}-list`;
  const [openState, setOpen] = React.useState(false);
  const open = openState || forceState === "open";
  const [active, setActive] = React.useState<number>(-1);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [pos, setPos] = React.useState<React.CSSProperties>({ visibility: "hidden" });

  const selected = props.multiple ? props.value : props.value ? [props.value] : [];
  const isSelected = (v: string) => selected.includes(v);
  const hasError = !!error;
  const captionText = typeof error === "string" ? error : caption;
  const enabledIdx = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);

  function openMenu() {
    if (disabled) return;
    const first = options.findIndex((o) => isSelected(o.value) && !o.disabled);
    setActive(first >= 0 ? first : enabledIdx[0] ?? -1);
    setOpen(true);
  }
  function close(focusTrigger = true) {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }
  function pick(i: number) {
    const o = options[i];
    if (!o || o.disabled) return;
    if (props.multiple) {
      const next = isSelected(o.value) ? props.value.filter((v) => v !== o.value) : [...props.value, o.value];
      props.onValueChange(next);
    } else {
      props.onValueChange(o.value);
      close();
    }
  }
  function moveActive(step: 1 | -1 | "first" | "last") {
    if (!enabledIdx.length) return;
    if (step === "first") return setActive(enabledIdx[0]);
    if (step === "last") return setActive(enabledIdx[enabledIdx.length - 1]);
    const pos = enabledIdx.indexOf(active);
    const next = pos < 0 ? enabledIdx[0] : enabledIdx[Math.min(Math.max(pos + step, 0), enabledIdx.length - 1)];
    setActive(next);
  }
  function onKeyDown(e: React.KeyboardEvent) {
    if (disabled) return;
    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); openMenu(); }
      return;
    }
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); moveActive(1); break;
      case "ArrowUp": e.preventDefault(); moveActive(-1); break;
      case "Home": e.preventDefault(); moveActive("first"); break;
      case "End": e.preventDefault(); moveActive("last"); break;
      case "Enter": case " ": e.preventDefault(); pick(active); break;
      case "Escape": e.preventDefault(); e.stopPropagation(); close(); break; // close the list, not the panel or modal around it
      case "Tab": close(false); break;
    }
  }

  // Close on outside click
  React.useEffect(() => {
    if (!openState) return;
    const onDown = (e: MouseEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [openState]);

  // Fixed position so modals and panels never clip the list. Caps the height to the room
  // available and opens upward when there's more room above.
  const place = React.useCallback(() => {
    const r = triggerRef.current?.getBoundingClientRect();
    const el = listRef.current;
    if (!r || !el) return;
    const natural = el.scrollHeight;
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = natural > below && above > below;
    const max = Math.max(120, Math.min(MENU_MAX, up ? above : below));
    const h = Math.min(natural, max);
    setPos({ top: up ? r.top - 6 - h : r.bottom + 6, left: r.left, width: r.width, maxHeight: max });
  }, []);
  React.useLayoutEffect(() => {
    if (!open || forceState === "open") return;
    place();
    const onMove = (e: Event) => { if (!listRef.current?.contains(e.target as Node)) place(); };
    window.addEventListener("scroll", onMove, true); window.addEventListener("resize", place);
    return () => { window.removeEventListener("scroll", onMove, true); window.removeEventListener("resize", place); };
  }, [open, forceState, place]);
  // Keep the active option in view while moving with the keyboard, and the chosen one on open.
  React.useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(`${listId}-${active}`)}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  const firstSelected = options.find((o) => o.value === selected[0]);
  const chevron = size === "md" ? 14 : 12;

  return (
    <div ref={rootRef} className={cn("flex w-full flex-col gap-[6px]", disabled && "opacity-60", className)}>
      {label && <FieldLabel id={labelId}>{label}</FieldLabel>}
      <div className="relative">
      <button
        ref={triggerRef}
        id={inputId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={label ? `${labelId} ${inputId}` : undefined}
        aria-label={!label ? ariaLabel : undefined}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={hasError || undefined}
        aria-describedby={captionText ? captionId : undefined}
        disabled={disabled}
        data-state={forceState === "hover" ? "hover" : undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          fieldBox(size, { error: hasError, disabled, open }),
          size === "md" ? "pr-[10px]" : "pr-2",
          "text-left outline-none disabled:cursor-not-allowed",
        )}
      >
        {IconLeft && <IconLeft size={size === "md" ? 16 : 12} className="shrink-0 text-icon-muted" aria-hidden />}
        <span className="flex min-w-0 flex-1 items-center gap-[6px]">
          {selected.length === 0 ? (
            <span className="truncate text-body-small-regular text-text-muted">{placeholder}</span>
          ) : props.multiple ? (
            <>
              <SelectTag
                onRemove={disabled ? undefined : () => props.onValueChange(props.value.filter((v) => v !== selected[0]))}
              >
                {firstSelected?.label}
              </SelectTag>
              {selected.length > 1 && <span className="text-body-small-regular text-text-muted">+{selected.length - 1}</span>}
            </>
          ) : (
            <span className="truncate text-body-small-regular text-text-primary">{firstSelected?.label}</span>
          )}
        </span>
        <ChevronDown size={chevron} className="shrink-0 text-icon-muted" aria-hidden />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable={props.multiple || undefined}
          aria-labelledby={label ? labelId : undefined}
          aria-label={!label ? ariaLabel : undefined}
          ref={listRef}
          style={forceState === "open" ? undefined : pos}
          className={cn(
            "z-50 flex flex-col overflow-y-auto overscroll-contain rounded-lg border border-border-default bg-bg-surface py-[6px] shadow-floating",
            forceState === "open" ? "absolute left-0 right-0 top-[calc(100%+6px)]" : "fixed",
          )}
        >
          {options.map((o, i) => (
            <SelectOptionRow
              key={o.value}
              id={`${listId}-${i}`}
              option={o}
              selected={isSelected(o.value)}
              active={i === active}
              onPointerEnter={() => !o.disabled && setActive(i)}
              onPick={() => pick(i)}
            />
          ))}
        </ul>
      )}
      </div>

      {captionText && <FieldCaption id={captionId} error={hasError}>{captionText}</FieldCaption>}
    </div>
  );
}

function SelectOptionRow({
  id, option, selected, active, onPointerEnter, onPick,
}: { id: string; option: SelectOption; selected: boolean; active: boolean; onPointerEnter: () => void; onPick: () => void }) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      data-active={active || undefined}
      onPointerEnter={onPointerEnter}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPick}
      className={cn(
        "flex h-[34px] shrink-0 cursor-pointer select-none items-center gap-2 px-4", // 34 · full-width rows, no gaps
        option.disabled && "pointer-events-none opacity-50",
        selected ? "bg-accent-primary-subtle" : "data-[active]:bg-bg-hover",
      )}
    >
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-body-small",
          option.disabled ? "text-text-muted" : selected ? "text-accent-primary" : "text-text-primary",
        )}
      >
        {option.label}
      </span>
      {option.meta && <span className="shrink-0 text-caption-medium tnum text-text-muted">{option.meta}</span>}
      {selected && <Check size={14} className="shrink-0 text-accent-primary" aria-hidden />}
    </li>
  );
}

/** The tag shown inside a multi select (Figma tag, state=default). */
function SelectTag({ children, onRemove }: { children: React.ReactNode; onRemove?: () => void }) {
  return (
    <span className="inline-flex h-[22px] shrink-0 items-center gap-[5px] rounded-sm border border-border-default bg-bg-surface-subtle pl-2 pr-[6px] text-label-default text-text-primary">
      {children}
      {onRemove && (
        <span
          role="button"
          tabIndex={-1}
          aria-label="Remove"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="text-icon-muted hover:text-text-primary"
        >
          <X size={10} aria-hidden />
        </span>
      )}
    </span>
  );
}
