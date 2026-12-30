"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatStatus } from "@/lib/formatStatus";
import { CLASS_DAYS } from "@/lib/schedule.conflicts";
import { ACADEMIC_TERMS, ACADEMIC_YEARS } from "@/lib/term-options";

interface ClassScheduleFiltersProps {
    search: string;
    onSearchChange: (value: string) => void;
    year: string;
    onYearChange: (value: string) => void;
    term: string;
    onTermChange: (value: string) => void;
    day: string;
    onDayChange: (value: string) => void;
    status: string;
    onStatusChange: (value: string) => void;
}

const days = ["ALL", ...CLASS_DAYS];

export function ClassScheduleFilters({
    search,
    onSearchChange,
    year,
    onYearChange,
    term,
    onTermChange,
    day,
    onDayChange,
    status,
    onStatusChange,
}: ClassScheduleFiltersProps) {
    return (
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:flex-wrap md:items-center">
            <div className="relative flex-1 md:min-w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search by course code, title or classroom..."
                    className="pl-9"
                />
            </div>

            <select
                aria-label="Year"
                value={year}
                onChange={(e) => onYearChange(e.target.value)}
                className="h-10 rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary"
            >
                <option value="ALL">All years</option>
                {ACADEMIC_YEARS.map((item) => (
                    <option key={item} value={item}>
                        {item}
                    </option>
                ))}
            </select>

            <select
                aria-label="Term"
                value={term}
                onChange={(e) => onTermChange(e.target.value)}
                className="h-10 rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary"
            >
                <option value="ALL">All terms</option>
                {ACADEMIC_TERMS.map((item) => (
                    <option key={item} value={item}>
                        {item}
                    </option>
                ))}
            </select>

            <select
                aria-label="Day"
                value={day}
                onChange={(e) => onDayChange(e.target.value)}
                className="h-10 rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary"
            >
                {days.map((item) => (
                    <option key={item} value={item}>
                        {item === "ALL" ? "All days" : formatStatus(item)}
                    </option>
                ))}
            </select>

            <select
                aria-label="Status"
                value={status}
                onChange={(e) => onStatusChange(e.target.value)}
                className="h-10 rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary"
            >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
            </select>
        </div>
    );
}