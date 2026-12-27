"use client";

import {
    ASSESSMENT_SECTIONS,
    matchesSectionFilter,
    type SectionFilterValue,
} from "@/lib/assesment.utils";
import { AssessmentSection } from "@/types/assesment.types";

interface Props {
    assessments: { section: AssessmentSection | null }[];
    value: SectionFilterValue;
    onChange: (value: SectionFilterValue) => void;
}

const OPTIONS: { value: SectionFilterValue; label: string }[] = [
    { value: "ALL", label: "All" },
    ...ASSESSMENT_SECTIONS,
    { value: "NONE", label: "No section" },
];

export default function SectionFilter({ assessments, value, onChange }: Props) {
    return (
        <div role="group" aria-label="Filter by section" className="flex flex-wrap gap-2">
            {OPTIONS.map((option) => {
                const active = option.value === value;
                const count = assessments.filter((a) =>
                    matchesSectionFilter(a, option.value)
                ).length;

                return (
                    <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(option.value)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${active
                            ? "border-primary bg-primary text-white"
                            : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:bg-secondary"
                            }`}
                    >
                        {option.label} ({count})
                    </button>
                );
            })}
        </div>
    );
}
