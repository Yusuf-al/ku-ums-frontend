"use client";

import { useMemo } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useQueryFilter } from "@/hooks/queries.hook";
import { useDisciplines } from "@/hooks/discipline.hooks";

type FilterOption = {
    value: string;
    label: string;
    code?: string | number;
};

type RawDiscipline = {
    name: string;
    code: string | number;
};

const ALL = "all";

const statusOptions: FilterOption[] = [
    { value: ALL, label: "All statuses" },
    { value: "ACTIVE", label: "Active" },
    { value: "INACTIVE", label: "Inactive" },
    { value: "ARCHIVED", label: "Archived" },
];

/** "Mass Communication & Journalism Discipline" -> "Mass Communication & Journalism" */
const cleanName = (name: string) =>
    name.replace(/\s+discipline$/i, "").trim();

function buildDisciplineOptions(raw: RawDiscipline[]): FilterOption[] {
    const options = raw.map((item) => ({
        code: item.code,
        value: item.name, // full name -> goes in the URL
        label: cleanName(item.name), // no "Discipline" -> shown in the dropdown
    }));

    return [{ value: ALL, label: "All Discipline", code: "All" }, ...options];
}

type FilterSelectProps = {
    label: string;
    value: string;
    options: FilterOption[];
    onValueChange: (value: string) => void;
    className?: string;
    disabled?: boolean;
    placeholder?: string;
};

function FilterSelect({
    label,
    value,
    options,
    onValueChange,
    className,
    disabled,
    placeholder,
}: FilterSelectProps) {
    const active = value !== ALL;

    return (
        <Select
            value={value}
            onChange={(key) => {
                if (key != null) onValueChange(String(key));
            }}
            isDisabled={disabled}
            placeholder={placeholder}
        >
            <SelectTrigger
                aria-label={label}
                className={`h-10 rounded-xl text-sm shadow-none transition-all duration-200 focus:ring-4 focus:ring-[#00AEEF]/10 ${active
                    ? "border-[#00AEEF]/40 bg-[#E5F7FD]/70 font-medium text-[#007FAE] hover:bg-[#E5F7FD]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    } ${className ?? ""}`}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem
                        key={option.value}
                        id={option.value}
                        textValue={option.label}
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export function StudentFilters() {
    const { data, isPending: disciplinePending } = useDisciplines();
    const { getQuery, updateQuery, updateQueries } = useQueryFilter();

    // Supports both `data = [...]` and `data = { data: [...] }` response shapes
    const rawDisciplines: RawDiscipline[] = useMemo(() => {
        if (Array.isArray(data)) return data;
        if (Array.isArray((data as any)?.data)) return (data as any).data;
        return [];
    }, [data]);

    const disciplineOptions = useMemo(
        () => buildDisciplineOptions(rawDisciplines),
        [rawDisciplines]
    );

    // Current values come from the URL query string
    const discipline = getQuery("discipline") || ALL;
    const status = getQuery("status") || ALL;

    // Ignore stale/unknown query values so the Select never shows blank
    const disciplineValue = disciplineOptions.some((o) => o.value === discipline)
        ? discipline
        : ALL;
    const statusValue = statusOptions.some((o) => o.value === status)
        ? status
        : ALL;

    const handleChange = (key: "discipline" | "status") => (value: string) => {
        // "all" clears the param so URLs stay clean
        updateQuery(key, value === ALL ? null : value);
    };

    const resetFilters = () => {
        updateQueries({
            searchTerm: null,
            discipline: null,
            status: null,
        });
    };

    const activeCount = [disciplineValue, statusValue].filter(
        (value) => value !== ALL
    ).length;

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex items-center gap-2.5 pr-1 text-sm font-medium text-slate-600">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <SlidersHorizontal className="h-4 w-4" />
                </span>
                Filters
                {activeCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00AEEF] px-1.5 text-[11px] font-semibold text-white shadow-sm">
                        {activeCount}
                    </span>
                )}
            </div>

            <span
                aria-hidden="true"
                className="hidden h-6 w-px bg-slate-200 sm:block"
            />

            <FilterSelect
                label="Filter by discipline"
                value={disciplineValue}
                options={disciplineOptions}
                onValueChange={handleChange("discipline")}
                disabled={disciplinePending}
                placeholder={disciplinePending ? "Loading..." : "All Discipline"}
                className="w-full sm:w-[260px]"
            />

            <FilterSelect
                label="Filter by status"
                value={statusValue}
                options={statusOptions}
                onValueChange={handleChange("status")}
                className="w-full sm:w-[160px]"
            />

            {activeCount > 0 && (
                <Button
                    type="button"
                    variant="ghost"
                    onClick={resetFilters}
                    className="h-10 gap-2 rounded-xl px-3 text-slate-500 hover:bg-slate-100 hover:text-slate-800 sm:ml-auto"
                >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                </Button>
            )}
        </div>
    );
}