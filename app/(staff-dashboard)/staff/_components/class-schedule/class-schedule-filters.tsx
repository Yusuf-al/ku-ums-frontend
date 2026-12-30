"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatStatus } from "@/lib/formatStatus";
import { CLASS_DAYS } from "@/lib/schedule.conflicts";

interface ClassScheduleFiltersProps {
    search: string;
    onSearchChange: (value: string) => void;
    day: string;
    onDayChange: (value: string) => void;
    status: string;
    onStatusChange: (value: string) => void;
}

const days = ["ALL", ...CLASS_DAYS];

export function ClassScheduleFilters({
    search,
    onSearchChange,
    day,
    onDayChange,
    status,
    onStatusChange,
}: ClassScheduleFiltersProps) {
    return (
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:flex-row md:items-center">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search by course code, title or classroom..."
                    className="pl-9"
                />
            </div>

            <select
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