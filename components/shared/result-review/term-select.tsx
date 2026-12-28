"use client";

import { useState } from "react";

import { useTerms } from "@/hooks/term.hook";
import type { ITerm } from "@/types/term.types";

/**
 * Terms whose results are being processed. Once a term is completed its review
 * data is deleted, and the results are on the student profiles.
 */
export function useResultTerm() {
    const { data, isPending, error } = useTerms();
    const [pickedId, setPickedId] = useState<string | null>(null);

    const terms: ITerm[] = ((data?.data ?? []) as ITerm[]).filter(
        (term) =>
            (term.status === "IN_PROGRESS" || term.status === "COMPLETED") &&
            !term.completedAt,
    );
    const term =
        terms.find((item) => item.id === pickedId) ??
        terms.find((item) => item.isCurrent) ??
        terms[0];

    return { terms, term, setTermId: setPickedId, isPending, error };
}

export default function TermSelect({
    terms,
    value,
    onChange,
}: {
    terms: ITerm[];
    value: string;
    onChange: (termId: string) => void;
}) {
    return (
        <select
            aria-label="Academic term"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand/40 sm:w-72"
        >
            {terms.map((term) => (
                <option key={term.id} value={term.id}>
                    {term.name} · {term.academicSession}
                    {term.isCurrent ? " (current)" : ""}
                </option>
            ))}
        </select>
    );
}
