"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Reusable date picker. Self-contained: no extra dependencies.
 * Value is an ISO date string ("YYYY-MM-DD") so it plugs straight into forms
 * and APIs. Put this file at: components/ui/date-picker.tsx
 */

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const pad = (n: number) => String(n).padStart(2, "0");

export function toISODate(d: Date) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromISODate(value?: string | null): Date | null {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y, m, d] = value.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    // Reject overflow dates such as 2026-02-31
    return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

function formatDisplay(d: Date) {
    return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
}

const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

export interface DatePickerProps {
    id?: string;
    /** ISO date string, e.g. "2026-10-25". Empty string / null / undefined = no date. */
    value?: string | null;
    onChange: (value: string) => void;
    onBlur?: () => void;
    placeholder?: string;
    /** Earliest selectable date (ISO). */
    min?: string;
    /** Latest selectable date (ISO). */
    max?: string;
    disabled?: boolean;
    /** Show a clear (×) button when a date is selected. Default true. */
    clearable?: boolean;
    /** 0 = Sunday, 1 = Monday, 6 = Saturday. Default 0. */
    weekStartsOn?: 0 | 1 | 6;
    /** Which edge of the trigger the popup aligns to. */
    align?: "left" | "right";
    invalid?: boolean;
    className?: string;
}

export function DatePicker({
    id,
    value,
    onChange,
    onBlur,
    placeholder = "Select date",
    min,
    max,
    disabled,
    clearable = true,
    weekStartsOn = 0,
    align = "left",
    invalid,
    className = "",
}: DatePickerProps) {
    const autoId = useId();
    const triggerId = id ?? autoId;
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const selected = fromISODate(value);
    const [open, setOpen] = useState(false);
    const [view, setView] = useState(() => startOfMonth(selected ?? new Date()));

    const today = new Date();
    const todayISO = toISODate(today);

    function close(returnFocus = false) {
        setOpen(false);
        onBlur?.();
        if (returnFocus) triggerRef.current?.focus();
    }

    function toggle() {
        if (disabled) return;
        if (open) return close();
        setView(startOfMonth(fromISODate(value) ?? new Date()));
        setOpen(true);
    }

    // Close on outside click / Escape
    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: MouseEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) close();
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") close(true);
        };
        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    // 6 weeks x 7 days grid for the visible month
    const cells = useMemo(() => {
        const offset = (view.getDay() - weekStartsOn + 7) % 7;
        const first = new Date(view.getFullYear(), view.getMonth(), 1 - offset);
        return Array.from({ length: 42 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + i));
    }, [view, weekStartsOn]);

    const weekdays = Array.from({ length: 7 }, (_, i) => WEEKDAYS[(i + weekStartsOn) % 7]);

    const thisYear = today.getFullYear();
    const yearFrom = Math.min(thisYear - 30, view.getFullYear());
    const yearTo = Math.max(thisYear + 10, view.getFullYear());
    const years = Array.from({ length: yearTo - yearFrom + 1 }, (_, i) => yearFrom + i);

    const isDisabledDay = (iso: string) => (min ? iso < min : false) || (max ? iso > max : false);

    function pick(date: Date) {
        const iso = toISODate(date);
        if (isDisabledDay(iso)) return;
        onChange(iso);
        close(true);
    }

    const shiftMonth = (delta: number) =>
        setView((v) => new Date(v.getFullYear(), v.getMonth() + delta, 1));

    const navBtn =
        "rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40";
    const headSelect =
        "rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40";

    return (
        <div ref={rootRef} className={`relative ${className}`}>
            <button
                ref={triggerRef}
                id={triggerId}
                type="button"
                disabled={disabled}
                onClick={toggle}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-invalid={invalid || undefined}
                className={`flex h-10 w-full items-center gap-2 rounded-lg border bg-card px-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${invalid
                    ? "border-red-400 focus-visible:ring-red-200"
                    : "border-border hover:border-border focus-visible:border-primary focus-visible:ring-brand/20"
                    } ${open ? "border-primary ring-2 ring-brand/20" : ""}`}
            >
                <CalendarDays size={16} className="shrink-0 text-muted-foreground/70" />
                <span className={`flex-1 truncate ${selected ? "text-foreground" : "text-muted-foreground/70"}`}>
                    {selected ? formatDisplay(selected) : placeholder}
                </span>
            </button>

            {clearable && selected && !disabled && (
                <button
                    type="button"
                    aria-label="Clear date"
                    onClick={() => {
                        onChange("");
                        onBlur?.();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground/70 transition hover:bg-muted hover:text-foreground"
                >
                    <X size={14} />
                </button>
            )}

            {open && (
                <div
                    role="dialog"
                    aria-label="Choose date"
                    className={`absolute top-full z-50 mt-2 w-[19rem] rounded-xl border border-border bg-card p-3 shadow-xl shadow-slate-900/10 ${align === "right" ? "right-0" : "left-0"
                        }`}
                >
                    {/* Header */}
                    <div className="mb-2 flex items-center justify-between gap-1">
                        <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)} className={navBtn}>
                            <ChevronLeft size={18} />
                        </button>
                        <div className="flex items-center">
                            <select
                                aria-label="Month"
                                value={view.getMonth()}
                                onChange={(e) => setView((v) => new Date(v.getFullYear(), Number(e.target.value), 1))}
                                className={headSelect}
                            >
                                {MONTHS.map((m, i) => (
                                    <option key={m} value={i}>{m}</option>
                                ))}
                            </select>
                            <select
                                aria-label="Year"
                                value={view.getFullYear()}
                                onChange={(e) => setView((v) => new Date(Number(e.target.value), v.getMonth(), 1))}
                                className={headSelect}
                            >
                                {years.map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                        <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className={navBtn}>
                            <ChevronRight size={18} />
                        </button>
                    </div>

                    {/* Weekday labels */}
                    <div className="grid grid-cols-7 pb-1">
                        {weekdays.map((d) => (
                            <span key={d} className="py-1 text-center text-[11px] font-semibold text-muted-foreground/70">
                                {d}
                            </span>
                        ))}
                    </div>

                    {/* Days */}
                    <div className="grid grid-cols-7 gap-y-0.5" role="grid">
                        {cells.map((date) => {
                            const iso = toISODate(date);
                            const inMonth = date.getMonth() === view.getMonth();
                            const isSelected = !!selected && iso === toISODate(selected);
                            const isToday = iso === todayISO;
                            const off = isDisabledDay(iso);
                            return (
                                <button
                                    key={iso}
                                    type="button"
                                    role="gridcell"
                                    disabled={off}
                                    aria-selected={isSelected}
                                    aria-current={isToday ? "date" : undefined}
                                    onClick={() => pick(date)}
                                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${isSelected
                                        ? "bg-primary font-semibold text-white shadow-sm"
                                        : off
                                            ? "cursor-not-allowed text-slate-300 dark:text-muted-foreground/40 line-through decoration-slate-200"
                                            : inMonth
                                                ? "text-foreground hover:bg-secondary hover:text-primary"
                                                : "text-slate-300 dark:text-muted-foreground/40 hover:bg-muted/50"
                                        } ${isToday && !isSelected ? "ring-1 ring-brand font-semibold text-primary" : ""}`}
                                >
                                    {date.getDate()}
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                        <button
                            type="button"
                            disabled={isDisabledDay(todayISO)}
                            onClick={() => pick(today)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-secondary disabled:cursor-not-allowed disabled:text-slate-300 dark:disabled:text-muted-foreground/40 disabled:hover:bg-transparent"
                        >
                            Today
                        </button>
                        {clearable && (
                            <button
                                type="button"
                                disabled={!selected}
                                onClick={() => {
                                    onChange("");
                                    close(true);
                                }}
                                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:text-slate-300 dark:disabled:text-muted-foreground/40 disabled:hover:bg-transparent"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default DatePicker;