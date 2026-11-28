"use client";

import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown, Inbox } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils"; // standard shadcn helper (clsx + tailwind-merge)

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type SortDirection = "asc" | "desc";

export interface SortState {
    key: string;
    direction: SortDirection;
}

export interface Column<T> {
    /** Unique column id. Also the sort key. */
    key: string;
    /** Display label shown in the header. */
    label: ReactNode;
    /** Field name or function used to read the raw value (for default cell + sorting). */
    accessor?: keyof T | ((row: T) => unknown);
    /** Custom cell renderer. Falls back to the accessor value (or "—"). */
    render?: (row: T, index: number) => ReactNode;
    /** Enables click / keyboard sorting on this column. */
    sortable?: boolean;
    /** Override the value used for sorting (defaults to the accessor value). */
    sortValue?: (row: T) => string | number | Date | boolean | null | undefined;
    align?: "left" | "center" | "right";
    /** Any CSS width, e.g. "160px" or "20%". */
    width?: string;
    /** Extra classes for the <td>. */
    className?: string;
    /** Extra classes for the <th>. */
    headClassName?: string;
}

export interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    /** Field name or function returning a unique key for each row. */
    rowKey: keyof T | ((row: T, index: number) => string | number);

    isLoading?: boolean;
    /** Number of skeleton rows while loading. */
    skeletonRows?: number;

    /** Simple text for the default empty state. */
    emptyMessage?: string;
    /** Fully custom empty state (replaces the default). */
    emptyState?: ReactNode;

    /** Makes rows clickable + keyboard accessible (Enter / Space). */
    onRowClick?: (row: T) => void;

    /** Initial sort (uncontrolled). */
    defaultSort?: SortState | null;
    /** Controlled sort. Pair with onSortChange. */
    sort?: SortState | null;
    onSortChange?: (sort: SortState | null) => void;
    /** Skip client-side sorting (use when the server sorts). */
    manualSort?: boolean;

    /** Accessible table caption (visually hidden). */
    caption?: string;
    /** Min table width before horizontal scroll kicks in. */
    minWidth?: number | string;
    className?: string;
    tableClassName?: string;
    rowClassName?: string | ((row: T, index: number) => string);
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const alignClass = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
} as const;

const justifyClass = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
} as const;

function readValue<T>(row: T, accessor?: Column<T>["accessor"]): unknown {
    if (!accessor) return undefined;
    return typeof accessor === "function" ? accessor(row) : row[accessor];
}

function compare(a: unknown, b: unknown): number {
    if (a instanceof Date) a = a.getTime();
    if (b instanceof Date) b = b.getTime();
    if (typeof a === "boolean") a = Number(a);
    if (typeof b === "boolean") b = Number(b);

    if (typeof a === "number" && typeof b === "number") return a - b;
    return String(a).localeCompare(String(b), undefined, {
        numeric: true,
        sensitivity: "base",
    });
}

const isEmpty = (v: unknown) => v === null || v === undefined || v === "";

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function DataTable<T>({
    data,
    columns,
    rowKey,
    isLoading = false,
    skeletonRows = 5,
    emptyMessage = "No data found",
    emptyState,
    onRowClick,
    defaultSort = null,
    sort: controlledSort,
    onSortChange,
    manualSort = false,
    caption,
    minWidth = 720,
    className,
    tableClassName,
    rowClassName,
}: DataTableProps<T>) {
    const [internalSort, setInternalSort] = useState<SortState | null>(defaultSort);
    const isControlled = controlledSort !== undefined;
    const sort = isControlled ? controlledSort : internalSort;

    const handleSort = (key: string) => {
        // cycle: none -> asc -> desc -> none
        let next: SortState | null;
        if (sort?.key !== key) next = { key, direction: "asc" };
        else if (sort.direction === "asc") next = { key, direction: "desc" };
        else next = null;

        if (!isControlled) setInternalSort(next);
        onSortChange?.(next);
    };

    const sortedData = useMemo(() => {
        if (manualSort || !sort) return data;
        const column = columns.find((c) => c.key === sort.key);
        if (!column) return data;

        const getValue = (row: T) =>
            column.sortValue ? column.sortValue(row) : readValue(row, column.accessor);

        return [...data].sort((a, b) => {
            const va = getValue(a);
            const vb = getValue(b);
            // empty values always go last, whatever the direction
            if (isEmpty(va) && isEmpty(vb)) return 0;
            if (isEmpty(va)) return 1;
            if (isEmpty(vb)) return -1;
            const result = compare(va, vb);
            return sort.direction === "asc" ? result : -result;
        });
    }, [data, columns, sort, manualSort]);

    const getKey = (row: T, index: number) =>
        typeof rowKey === "function" ? rowKey(row, index) : (row[rowKey] as string | number);

    const handleRowKeyDown = (e: KeyboardEvent<HTMLTableRowElement>, row: T) => {
        if (e.target !== e.currentTarget) return; // ignore keys from inner controls
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onRowClick?.(row);
        }
    };

    const handleRowClick = (e: React.MouseEvent, row: T) => {
        // don't hijack clicks on links/buttons/inputs inside the row
        if ((e.target as HTMLElement).closest("a,button,input,select,textarea,label")) return;
        onRowClick?.(row);
    };

    const showEmpty = !isLoading && sortedData.length === 0;

    return (
        <Card
            className={cn(
                "overflow-hidden rounded-2xl border-slate-200/70 p-0 shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
                className,
            )}
        >
            {/* Horizontal scroll wrapper keeps the layout intact on small screens */}
            <div className="w-full overflow-x-auto">
                <table
                    className={cn("w-full border-collapse text-sm", tableClassName)}
                    style={{ minWidth }}
                    aria-busy={isLoading}
                >
                    {caption && <caption className="sr-only">{caption}</caption>}

                    <thead className="border-b border-slate-100 bg-slate-50/80">
                        <tr>
                            {columns.map((col) => {
                                const align = col.align ?? "left";
                                const isSorted = sort?.key === col.key;
                                const ariaSort = !col.sortable
                                    ? undefined
                                    : isSorted
                                        ? sort!.direction === "asc"
                                            ? "ascending"
                                            : "descending"
                                        : "none";

                                return (
                                    <th
                                        key={col.key}
                                        scope="col"
                                        aria-sort={ariaSort}
                                        style={col.width ? { width: col.width } : undefined}
                                        className={cn(
                                            "px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500",
                                            alignClass[align],
                                            col.headClassName,
                                        )}
                                    >
                                        {col.sortable ? (
                                            <button
                                                type="button"
                                                onClick={() => handleSort(col.key)}
                                                className={cn(
                                                    "group inline-flex w-full items-center gap-1.5 rounded uppercase tracking-wider outline-none transition-colors hover:text-[#17364D] focus-visible:ring-2 focus-visible:ring-[#007FAE]/50",
                                                    justifyClass[align],
                                                    isSorted && "text-[#17364D]",
                                                )}
                                            >
                                                <span>{col.label}</span>
                                                {isSorted ? (
                                                    sort!.direction === "asc" ? (
                                                        <ArrowUp className="size-3.5" aria-hidden />
                                                    ) : (
                                                        <ArrowDown className="size-3.5" aria-hidden />
                                                    )
                                                ) : (
                                                    <ChevronsUpDown
                                                        className="size-3.5 opacity-40 group-hover:opacity-80"
                                                        aria-hidden
                                                    />
                                                )}
                                            </button>
                                        ) : (
                                            col.label
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {/* Loading */}
                        {isLoading &&
                            Array.from({ length: skeletonRows }).map((_, r) => (
                                <tr key={`skeleton-${r}`} aria-hidden>
                                    {columns.map((col, c) => (
                                        <td key={col.key} className="px-5 py-4">
                                            <div
                                                className={cn(
                                                    "h-4 animate-pulse rounded-md bg-slate-100",
                                                    col.align === "right" && "ml-auto",
                                                    col.align === "center" && "mx-auto",
                                                )}
                                                style={{ width: `${55 + ((r + c * 2) % 4) * 12}%` }}
                                            />
                                        </td>
                                    ))}
                                </tr>
                            ))}

                        {/* Empty */}
                        {showEmpty && (
                            <tr>
                                <td colSpan={columns.length} className="p-0">
                                    {emptyState ?? (
                                        <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
                                            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                                <Inbox className="size-6" aria-hidden />
                                            </div>
                                            <p className="text-sm font-semibold text-[#17364D]">{emptyMessage}</p>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        )}

                        {/* Rows */}
                        {!isLoading &&
                            sortedData.map((row, index) => {
                                const clickable = !!onRowClick;
                                return (
                                    <tr
                                        key={getKey(row, index)}
                                        tabIndex={clickable ? 0 : undefined}
                                        onClick={clickable ? (e) => handleRowClick(e, row) : undefined}
                                        onKeyDown={clickable ? (e) => handleRowKeyDown(e, row) : undefined}
                                        className={cn(
                                            "transition-colors hover:bg-slate-50/70",
                                            clickable &&
                                            "cursor-pointer outline-none focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#007FAE]/50",
                                            typeof rowClassName === "function"
                                                ? rowClassName(row, index)
                                                : rowClassName,
                                        )}
                                    >
                                        {columns.map((col) => {
                                            const value = readValue(row, col.accessor);
                                            return (
                                                <td
                                                    key={col.key}
                                                    className={cn(
                                                        "px-5 py-4 text-slate-700",
                                                        alignClass[col.align ?? "left"],
                                                        col.className,
                                                    )}
                                                >
                                                    {col.render
                                                        ? col.render(row, index)
                                                        : isEmpty(value)
                                                            ? "—"
                                                            : (value as ReactNode)}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                    </tbody>
                </table>
            </div>

            {/* Screen-reader announcement for loading */}
            {isLoading && (
                <span role="status" className="sr-only">
                    Loading data
                </span>
            )}
        </Card>
    );
}

export default DataTable;