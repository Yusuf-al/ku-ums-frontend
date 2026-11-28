"use client";

import { useMemo } from "react";
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useQueryFilter } from "@/hooks/queries.hook";


type PageItem = number | "dots-left" | "dots-right";

const range = (start: number, end: number) =>
    Array.from({ length: Math.max(end - start + 1, 0) }, (_, i) => start + i);

/** 1 … 4 5 [6] 7 8 … 20 — always the same number of slots, so it never jumps */
function getPageItems(current: number, total: number, sibling: number): PageItem[] {
    const slots = sibling * 2 + 5;
    if (total <= slots) return range(1, total);

    const left = Math.max(current - sibling, 1);
    const right = Math.min(current + sibling, total);
    const showLeftDots = left > 2;
    const showRightDots = right < total - 1;
    const edgeCount = 3 + 2 * sibling;

    if (!showLeftDots && showRightDots) {
        return [...range(1, edgeCount), "dots-right", total];
    }
    if (showLeftDots && !showRightDots) {
        return [1, "dots-left", ...range(total - edgeCount + 1, total)];
    }
    return [1, "dots-left", ...range(left, right), "dots-right", total];
}

const toPositiveInt = (value: string | null | undefined, fallback: number) => {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : fallback;
};


const navButton =
    "flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:border-[#00AEEF]/40 hover:bg-[#E5F7FD] hover:text-[#007FAE] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00AEEF]/15 disabled:pointer-events-none disabled:opacity-40";

function PageButton({ page, active, onClick }: {
    page: number;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={`Page ${page}`}
            aria-current={active ? "page" : undefined}
            className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-2.5 text-sm font-medium tabular-nums transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00AEEF]/15 ${active
                ? "bg-[#00AEEF] text-white shadow-sm shadow-[#00AEEF]/30"
                : "border border-transparent text-slate-600 hover:border-[#00AEEF]/40 hover:bg-[#E5F7FD] hover:text-[#007FAE]"
                }`}
        >
            {page}
        </button>
    );
}


interface PaginationProps {

    totalItems: number;

    page?: number;
    limit?: number;
    onPageChange?: (page: number) => void;
    onLimitChange?: (limit: number) => void;
    syncUrl?: boolean;
    pageSizeOptions?: number[];
    defaultLimit?: number;
    pageKey?: string;
    limitKey?: string;
    siblingCount?: number;
    itemLabel?: string;
    isLoading?: boolean;
    className?: string;
}

export function DataPagination({
    totalItems,
    page: pageProp,
    limit: limitProp,
    onPageChange,
    onLimitChange,
    syncUrl = true,
    pageSizeOptions = [5, 10, 20, 50, 100],
    defaultLimit = 10,
    pageKey = "page",
    limitKey = "limit",
    siblingCount = 1,
    itemLabel = "results",
    isLoading = false,
    className,
}: PaginationProps) {
    const { getQuery, updateQuery, updateQueries } = useQueryFilter();

    const limit =
        limitProp ??
        (syncUrl ? toPositiveInt(getQuery(limitKey), defaultLimit) : defaultLimit);
    const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
    // Clamp so a stale ?page=99 never shows an empty state
    const page = Math.min(
        pageProp ?? (syncUrl ? toPositiveInt(getQuery(pageKey), 1) : 1),
        totalPages,
    );

    const items = useMemo(
        () => getPageItems(page, totalPages, siblingCount),
        [page, totalPages, siblingCount],
    );

    if (totalItems <= 0) return null;

    const from = (page - 1) * limit + 1;
    const to = Math.min(page * limit, totalItems);

    const goTo = (next: number) => {
        const target = Math.min(Math.max(next, 1), totalPages);
        if (target === page) return;

        if (syncUrl) updateQuery(pageKey, target === 1 ? null : String(target));
        onPageChange?.(target);
    };

    const changeLimit = (next: number) => {
        if (next === limit) return;

        // A new page size always sends the user back to page 1.
        if (syncUrl) {
            updateQueries({
                [limitKey]: next === defaultLimit ? null : String(next),
                [pageKey]: null,
            });
        }
        onLimitChange?.(next);
        if (page !== 1) onPageChange?.(1);
    };

    const sizeOptions = pageSizeOptions.includes(limit)
        ? pageSizeOptions
        : [...pageSizeOptions, limit].sort((a, b) => a - b);

    const atStart = page <= 1 || isLoading;
    const atEnd = page >= totalPages || isLoading;

    return (
        <nav
            aria-label="Pagination"
            className={`flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between ${className ?? ""}`}
        >
            {/* Summary + rows per page */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                <p>
                    Showing{" "}
                    <span className="font-semibold text-slate-800">
                        {from}–{to}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-800">
                        {totalItems.toLocaleString()}
                    </span>{" "}
                    {itemLabel}
                </p>

                <div className="flex items-center gap-2">
                    <span className="hidden sm:inline">Rows per page</span>
                    <Select
                        value={String(limit)}
                        onChange={(key) => {
                            if (key != null) changeLimit(Number(key));
                        }}
                        isDisabled={isLoading}
                        className="px-2"
                    >
                        <SelectTrigger
                            aria-label="Rows per page"
                            className="h-9 w-[84px] rounded-xl border-slate-200 bg-white text-sm shadow-none hover:border-slate-300 focus:ring-4 focus:ring-[#00AEEF]/10"
                        >
                            <SelectValue className="px-2" />
                        </SelectTrigger>
                        <SelectContent >
                            {sizeOptions.map((size) => (
                                <SelectItem
                                    key={size}
                                    className="px-2"
                                    id={String(size)}
                                    textValue={String(size)}
                                >
                                    {size}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between gap-1.5 sm:justify-end">
                <button
                    type="button"
                    aria-label="First page"
                    disabled={atStart}
                    onClick={() => goTo(1)}
                    className={`${navButton} hidden sm:flex`}
                >
                    <ChevronsLeft className="h-4 w-4" />
                </button>

                <button
                    type="button"
                    aria-label="Previous page"
                    disabled={atStart}
                    onClick={() => goTo(page - 1)}
                    className={navButton}
                >
                    <ChevronLeft className="h-4 w-4" />
                </button>

                {/* Mobile: compact indicator */}
                <span className="px-3 text-sm text-slate-500 sm:hidden">
                    Page{" "}
                    <span className="font-semibold text-slate-800">{page}</span>{" "}
                    of {totalPages}
                </span>

                {/* Desktop: page numbers */}
                <div className="hidden items-center gap-1 px-1 sm:flex">
                    {items.map((item) =>
                        typeof item === "number" ? (
                            <PageButton
                                key={item}
                                page={item}
                                active={item === page}
                                onClick={() => goTo(item)}
                            />
                        ) : (
                            <span
                                key={item}
                                aria-hidden="true"
                                className="flex h-9 w-7 items-center justify-center text-slate-400"
                            >
                                …
                            </span>
                        ),
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Next page"
                    disabled={atEnd}
                    onClick={() => goTo(page + 1)}
                    className={navButton}
                >
                    <ChevronRight className="h-4 w-4" />
                </button>

                <button
                    type="button"
                    aria-label="Last page"
                    disabled={atEnd}
                    onClick={() => goTo(totalPages)}
                    className={`${navButton} hidden sm:flex`}
                >
                    <ChevronsRight className="h-4 w-4" />
                </button>
            </div>
        </nav>
    );
}