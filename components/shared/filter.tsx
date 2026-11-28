// "use client";

// import { useEffect, useMemo, useRef, useState } from "react";
// import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select";
// import { useQueryFilter } from "@/hooks/queries.hook";

// /* -------------------------------------------------------------------------- */
// /*  Types                                                                     */
// /* -------------------------------------------------------------------------- */

// export const FILTER_ALL = "all";

// export type FilterOption = {
//     value: string;
//     label: string;
// };

// type BaseFilter = {
//     /** Query-string key, e.g. "status" -> ?status=ACTIVE */
//     key: string;
//     /** Used for aria-labels and the active-filter chips */
//     label: string;
//     /** Extra classes for the control (use to change its width) */
//     className?: string;
// };

// export type SelectFilterConfig = BaseFilter & {
//     type: "select";
//     options: FilterOption[];
//     /** Text of the "no filter" option. Default: `All ${label}` */
//     allLabel?: string;
//     /** Remove the "no filter" option entirely */
//     hideAll?: boolean;
//     isLoading?: boolean;
//     placeholder?: string;
// };

// export type SearchFilterConfig = BaseFilter & {
//     type: "search";
//     placeholder?: string;
//     /** Debounce before the URL is updated. Default 400ms */
//     debounceMs?: number;
// };

// export type FilterConfig = SelectFilterConfig | SearchFilterConfig;

// /* -------------------------------------------------------------------------- */
// /*  Select control                                                            */
// /* -------------------------------------------------------------------------- */

// function FilterSelect({ config, value, onChange }: {
//     config: SelectFilterConfig;
//     value: string;
//     onChange: (value: string) => void;
// }) {
//     const options = useMemo<FilterOption[]>(
//         () => [
//             ...(config.hideAll
//                 ? []
//                 : [{ value: FILTER_ALL, label: config.allLabel ?? `All ${config.label}` }]),
//             ...config.options,
//         ],
//         [config.hideAll, config.allLabel, config.label, config.options],
//     );

//     const active = value !== FILTER_ALL;

//     return (
//         <Select
//             value={value}
//             onChange={(key) => {
//                 if (key != null) onChange(String(key));
//             }}
//             isDisabled={config.isLoading}
//             placeholder={config.isLoading ? "Loading..." : config.placeholder}
//         >
//             <SelectTrigger
//                 aria-label={`Filter by ${config.label}`}
//                 className={`h-10 rounded-xl px-4 text-sm shadow-none transition-all duration-200 focus:ring-4 focus:ring-[#00AEEF]/10 ${active
//                     ? "border-[#00AEEF]/40 bg-[#E5F7FD]/70 font-medium text-[#007FAE] hover:bg-[#E5F7FD]"
//                     : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
//                     } ${config.className ?? "w-full sm:w-[200px]"}`}
//             >
//                 <SelectValue />
//             </SelectTrigger>

//             <SelectContent>
//                 {options.map((option) => (
//                     <SelectItem
//                         key={option.value}
//                         id={option.value}
//                         textValue={option.label}
//                         className="px-4"
//                     >
//                         {option.label}
//                     </SelectItem>
//                 ))}
//             </SelectContent>
//         </Select>
//     );
// }

// /* -------------------------------------------------------------------------- */
// /*  Search control (debounced, synced with the URL)                           */
// /* -------------------------------------------------------------------------- */

// function FilterSearch({ config, urlValue, onCommit }: {
//     config: SearchFilterConfig;
//     urlValue: string;
//     onCommit: (value: string) => void;
// }) {
//     const [text, setText] = useState(urlValue);
//     const lastCommitted = useRef(urlValue);

//     // URL changed from outside (reset button, back button, chip removed)
//     useEffect(() => {
//         if (urlValue === lastCommitted.current) return;
//         lastCommitted.current = urlValue;
//         setText(urlValue);
//     }, [urlValue]);

//     // Debounced push to the URL
//     useEffect(() => {
//         if (text === lastCommitted.current) return;

//         const timer = setTimeout(() => {
//             lastCommitted.current = text;
//             onCommit(text.trim());
//         }, config.debounceMs ?? 400);

//         return () => clearTimeout(timer);
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [text]);

//     const active = text.trim().length > 0;

//     return (
//         <div
//             className={`relative ${config.className ?? "w-full sm:w-72"}`}
//         >
//             <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

//             <input
//                 type="text"
//                 value={text}
//                 onChange={(event) => setText(event.target.value)}
//                 placeholder={config.placeholder ?? `Search ${config.label.toLowerCase()}...`}
//                 aria-label={`Search ${config.label}`}
//                 className={`h-10 w-full rounded-xl border pl-10 pr-9  text-sm outline-none transition-all duration-200 placeholder:text-slate-400 focus:ring-4 focus:ring-[#00AEEF]/10 ${active
//                     ? "border-[#00AEEF]/40 bg-[#E5F7FD]/70 text-[#007FAE]"
//                     : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-[#00AEEF]/50"
//                     }`}
//             />

//             {active && (
//                 <button
//                     type="button"
//                     aria-label="Clear search"
//                     onClick={() => setText("")}
//                     className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
//                 >
//                     <X className="h-3.5 w-3.5" />
//                 </button>
//             )}
//         </div>
//     );
// }

// /* -------------------------------------------------------------------------- */
// /*  Main component                                                            */
// /* -------------------------------------------------------------------------- */

// interface DataFiltersProps {
//     filters: FilterConfig[];
//     /** Query key reset to page 1 whenever a filter changes. Default "page" */
//     pageKey?: string;
//     /** Slot on the right side of the bar, e.g. an "Add student" button */
//     actions?: React.ReactNode;
//     /** Show removable chips for the active filters. Default true */
//     showChips?: boolean;
//     className?: string;
// }

// export function DataFilters({
//     filters,
//     pageKey = "page",
//     actions,
//     showChips = true,
//     className,
// }: DataFiltersProps) {
//     const { getQuery, updateQueries } = useQueryFilter();

//     const setValues = (values: Record<string, string | null>) => {
//         // Any filter change sends the user back to the first page.
//         updateQueries({ ...values, [pageKey]: null });
//     };

//     /** Currently active filters, resolved against their config */
//     const activeFilters = filters.flatMap((filter) => {
//         const raw = getQuery(filter.key) ?? "";
//         if (!raw || raw === FILTER_ALL) return [];

//         if (filter.type === "select") {
//             const option = filter.options.find((o) => o.value === raw);
//             // Ignore stale/unknown values in the URL
//             return option
//                 ? [{ key: filter.key, label: filter.label, text: option.label }]
//                 : [];
//         }

//         return [{ key: filter.key, label: filter.label, text: `"${raw}"` }];
//     });

//     const resetFilters = () => {
//         setValues(Object.fromEntries(filters.map((f) => [f.key, null])));
//     };

//     return (
//         <div
//             className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${className ?? ""}`}
//         >
//             <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
//                 {/* Label + active count */}
//                 <div className="flex items-center gap-2.5 pr-1 text-sm font-medium text-slate-600">
//                     <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
//                         <SlidersHorizontal className="h-4 w-4" />
//                     </span>
//                     Filters
//                     {activeFilters.length > 0 && (
//                         <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00AEEF] px-1.5 text-[11px] font-semibold text-white shadow-sm">
//                             {activeFilters.length}
//                         </span>
//                     )}
//                 </div>

//                 <span
//                     aria-hidden="true"
//                     className="hidden h-6 w-px bg-slate-200 lg:block"
//                 />

//                 {/* Controls */}
//                 {filters.map((filter) =>
//                     filter.type === "select" ? (
//                         <FilterSelect
//                             key={filter.key}
//                             config={filter}
//                             value={
//                                 filter.options.some(
//                                     (o) => o.value === getQuery(filter.key),
//                                 )
//                                     ? (getQuery(filter.key) as string)
//                                     : FILTER_ALL
//                             }
//                             onChange={(value) =>
//                                 setValues({
//                                     [filter.key]: value === FILTER_ALL ? null : value,
//                                 })
//                             }
//                         />
//                     ) : (
//                         <FilterSearch
//                             key={filter.key}
//                             config={filter}
//                             urlValue={getQuery(filter.key) ?? ""}
//                             onCommit={(value) =>
//                                 setValues({ [filter.key]: value || null })
//                             }
//                         />
//                     ),
//                 )}

//                 {/* Reset + actions */}
//                 <div className="flex items-center gap-2 lg:ml-auto">
//                     {activeFilters.length > 0 && (
//                         <Button
//                             type="button"
//                             variant="ghost"
//                             onClick={resetFilters}
//                             className="h-10 gap-2 rounded-xl px-3 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
//                         >
//                             <RotateCcw className="h-4 w-4" />
//                             Reset
//                         </Button>
//                     )}
//                     {actions}
//                 </div>
//             </div>

//             {/* Active filter chips */}
//             {showChips && activeFilters.length > 0 && (
//                 <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
//                     <span className="text-xs font-medium text-slate-400">
//                         Active:
//                     </span>

//                     {activeFilters.map((item) => (
//                         <span
//                             key={item.key}
//                             className="inline-flex items-center gap-1.5 rounded-full border border-[#00AEEF]/30 bg-[#E5F7FD] py-1 pl-3 pr-1.5 text-xs font-medium text-[#007FAE]"
//                         >
//                             <span className="text-[#007FAE]/70">{item.label}:</span>
//                             {item.text}
//                             <button
//                                 type="button"
//                                 aria-label={`Remove ${item.label} filter`}
//                                 onClick={() => setValues({ [item.key]: null })}
//                                 className="flex h-4 w-4 items-center justify-center rounded-full transition-colors hover:bg-[#00AEEF]/20"
//                             >
//                                 <X className="h-3 w-3" />
//                             </button>
//                         </span>
//                     ))}
//                 </div>
//             )}
//         </div>
//     );
// }

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useQueryFilter } from "@/hooks/queries.hook";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export const FILTER_ALL = "all";

export type FilterOption = {
    value: string;
    label: string;
};

type BaseFilter = {
    /** Query-string key, e.g. "status" -> ?status=ACTIVE */
    key: string;
    /** Used for aria-labels and the active-filter chips */
    label: string;
    /** Extra classes for the control (use to change its width) */
    className?: string;
};

export type SelectFilterConfig = BaseFilter & {
    type: "select";
    options: FilterOption[];
    /** Text of the "no filter" option. Default: `All ${label}` */
    allLabel?: string;
    /** Remove the "no filter" option entirely */
    hideAll?: boolean;
    isLoading?: boolean;
    placeholder?: string;
};

export type SearchFilterConfig = BaseFilter & {
    type: "search";
    placeholder?: string;
    /** Debounce before the URL is updated. Default 400ms */
    debounceMs?: number;
};

/**
 * A read-only, display-only field (e.g. the staff member's own discipline).
 * It is not stored in the URL, is not counted as an active filter and is
 * untouched by the Reset button. Apply the actual filtering in your query.
 */
export type LockedFilterConfig = BaseFilter & {
    type: "locked";
    /** Text shown inside the locked field */
    value: string;
};

export type FilterConfig =
    | SelectFilterConfig
    | SearchFilterConfig
    | LockedFilterConfig;

/* -------------------------------------------------------------------------- */
/*  Select control                                                            */
/* -------------------------------------------------------------------------- */

function FilterSelect({ config, value, onChange }: {
    config: SelectFilterConfig;
    value: string;
    onChange: (value: string) => void;
}) {
    const options = useMemo<FilterOption[]>(
        () => [
            ...(config.hideAll
                ? []
                : [{ value: FILTER_ALL, label: config.allLabel ?? `All ${config.label}` }]),
            ...config.options,
        ],
        [config.hideAll, config.allLabel, config.label, config.options],
    );

    const active = value !== FILTER_ALL;

    return (
        <Select
            value={value}
            onChange={(key) => {
                if (key != null) onChange(String(key));
            }}
            isDisabled={config.isLoading}
            placeholder={config.isLoading ? "Loading..." : config.placeholder}
        >
            <SelectTrigger
                aria-label={`Filter by ${config.label}`}
                className={`h-10 rounded-xl px-4 text-sm shadow-none transition-all duration-200 focus:ring-4 focus:ring-[#00AEEF]/10 ${active
                    ? "border-[#00AEEF]/40 bg-[#E5F7FD]/70 font-medium text-[#007FAE] hover:bg-[#E5F7FD]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    } ${config.className ?? "w-full sm:w-[200px]"}`}
            >
                <SelectValue />
            </SelectTrigger>

            <SelectContent>
                {options.map((option) => (
                    <SelectItem
                        key={option.value}
                        id={option.value}
                        textValue={option.label}
                        className="px-4"
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

/* -------------------------------------------------------------------------- */
/*  Locked control (read-only)                                                */
/* -------------------------------------------------------------------------- */

function FilterLocked({ config }: { config: LockedFilterConfig }) {
    return (
        <div
            role="textbox"
            aria-readonly="true"
            aria-disabled="true"
            aria-label={`${config.label} (locked)`}
            title={`${config.label} is locked to your account`}
            className={`flex h-10 cursor-not-allowed select-none items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-500 ${config.className ?? "w-full sm:w-[240px]"}`}
        >
            <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{config.value}</span>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Search control (debounced, synced with the URL)                           */
/* -------------------------------------------------------------------------- */

function FilterSearch({ config, urlValue, onCommit }: {
    config: SearchFilterConfig;
    urlValue: string;
    onCommit: (value: string) => void;
}) {
    const [text, setText] = useState(urlValue);
    const lastCommitted = useRef(urlValue);

    // URL changed from outside (reset button, back button, chip removed)
    useEffect(() => {
        if (urlValue === lastCommitted.current) return;
        lastCommitted.current = urlValue;
        setText(urlValue);
    }, [urlValue]);

    // Debounced push to the URL
    useEffect(() => {
        if (text === lastCommitted.current) return;

        const timer = setTimeout(() => {
            lastCommitted.current = text;
            onCommit(text.trim());
        }, config.debounceMs ?? 400);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text]);

    const active = text.trim().length > 0;

    return (
        <div
            className={`relative ${config.className ?? "w-full sm:w-72"}`}
        >
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
                type="text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={config.placeholder ?? `Search ${config.label.toLowerCase()}...`}
                aria-label={`Search ${config.label}`}
                className={`h-10 w-full rounded-xl border pl-10 pr-9  text-sm outline-none transition-all duration-200 placeholder:text-slate-400 focus:ring-4 focus:ring-[#00AEEF]/10 ${active
                    ? "border-[#00AEEF]/40 bg-[#E5F7FD]/70 text-[#007FAE]"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-[#00AEEF]/50"
                    }`}
            />

            {active && (
                <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setText("")}
                    className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            )}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Main component                                                            */
/* -------------------------------------------------------------------------- */

interface DataFiltersProps {
    filters: FilterConfig[];
    /** Query key reset to page 1 whenever a filter changes. Default "page" */
    pageKey?: string;
    /** Slot on the right side of the bar, e.g. an "Add student" button */
    actions?: React.ReactNode;
    /** Show removable chips for the active filters. Default true */
    showChips?: boolean;
    className?: string;
}

export function DataFilters({
    filters,
    pageKey = "page",
    actions,
    showChips = true,
    className,
}: DataFiltersProps) {
    const { getQuery, updateQueries } = useQueryFilter();

    const setValues = (values: Record<string, string | null>) => {
        // Any filter change sends the user back to the first page.
        updateQueries({ ...values, [pageKey]: null });
    };

    /** Currently active filters, resolved against their config */
    const activeFilters = filters.flatMap((filter) => {
        // Locked fields are display-only: never active, never removable
        if (filter.type === "locked") return [];

        const raw = getQuery(filter.key) ?? "";
        if (!raw || raw === FILTER_ALL) return [];

        if (filter.type === "select") {
            const option = filter.options.find((o) => o.value === raw);
            // Ignore stale/unknown values in the URL
            return option
                ? [{ key: filter.key, label: filter.label, text: option.label }]
                : [];
        }

        return [{ key: filter.key, label: filter.label, text: `"${raw}"` }];
    });

    const resetFilters = () => {
        setValues(
            Object.fromEntries(
                filters
                    .filter((f) => f.type !== "locked")
                    .map((f) => [f.key, null]),
            ),
        );
    };

    return (
        <div
            className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${className ?? ""}`}
        >
            <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
                {/* Label + active count */}
                <div className="flex items-center gap-2.5 pr-1 text-sm font-medium text-slate-600">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <SlidersHorizontal className="h-4 w-4" />
                    </span>
                    Filters
                    {activeFilters.length > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00AEEF] px-1.5 text-[11px] font-semibold text-white shadow-sm">
                            {activeFilters.length}
                        </span>
                    )}
                </div>

                <span
                    aria-hidden="true"
                    className="hidden h-6 w-px bg-slate-200 lg:block"
                />

                {/* Controls */}
                {filters.map((filter) => {
                    if (filter.type === "locked") {
                        return <FilterLocked key={filter.key} config={filter} />;
                    }

                    if (filter.type === "select") {
                        return (
                            <FilterSelect
                                key={filter.key}
                                config={filter}
                                value={
                                    filter.options.some(
                                        (o) => o.value === getQuery(filter.key),
                                    )
                                        ? (getQuery(filter.key) as string)
                                        : FILTER_ALL
                                }
                                onChange={(value) =>
                                    setValues({
                                        [filter.key]: value === FILTER_ALL ? null : value,
                                    })
                                }
                            />
                        );
                    }

                    return (
                        <FilterSearch
                            key={filter.key}
                            config={filter}
                            urlValue={getQuery(filter.key) ?? ""}
                            onCommit={(value) =>
                                setValues({ [filter.key]: value || null })
                            }
                        />
                    );
                })}

                {/* Reset + actions */}
                <div className="flex items-center gap-2 lg:ml-auto">
                    {activeFilters.length > 0 && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={resetFilters}
                            className="h-10 gap-2 rounded-xl px-3 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Reset
                        </Button>
                    )}
                    {actions}
                </div>
            </div>

            {/* Active filter chips */}
            {showChips && activeFilters.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-400">
                        Active:
                    </span>

                    {activeFilters.map((item) => (
                        <span
                            key={item.key}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#00AEEF]/30 bg-[#E5F7FD] py-1 pl-3 pr-1.5 text-xs font-medium text-[#007FAE]"
                        >
                            <span className="text-[#007FAE]/70">{item.label}:</span>
                            {item.text}
                            <button
                                type="button"
                                aria-label={`Remove ${item.label} filter`}
                                onClick={() => setValues({ [item.key]: null })}
                                className="flex h-4 w-4 items-center justify-center rounded-full transition-colors hover:bg-[#00AEEF]/20"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}