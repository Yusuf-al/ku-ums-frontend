"use client";

import { ICumulativeResult } from "@/types/termResult.types";



const standingLabel = (s: string) =>
    s.toLowerCase().split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

export function CumulativeSummary({ data }: { data: ICumulativeResult }) {
    const stats = [
        { label: "Cumulative GPA", value: data.cumulativeGpa.toFixed(2) },
        { label: "Credits Attempted", value: String(data.totalCreditsAttempted) },
        { label: "Credits Earned", value: String(data.totalCreditsEarned) },
        { label: "Academic Standing", value: standingLabel(data.academicStanding) },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s) => (
                <div key={s.label} className="rounded-xl border border-border bg-card p-4">
                    <p className="text-xs font-medium text-muted-foreground/70">{s.label}</p>
                    <p className="mt-2 text-2xl font-bold text-foreground">{s.value}</p>
                </div>
            ))}
        </div>
    );
}