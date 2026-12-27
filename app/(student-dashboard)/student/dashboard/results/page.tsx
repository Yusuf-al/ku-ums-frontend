"use client";

import { useState } from "react";


import { useMyCumulativeResult, useMyTermResult } from "@/hooks/termResult.hook";
import { CumulativeSummary } from "../../_components/termResult/cumulative-summary";
import { TermResultTable } from "../../_components/termResult/term-result-table";
import { TermHistory } from "../../_components/termResult/term-history";

function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />;
}

export default function ResultsPage() {
    const cumulative = useMyCumulativeResult();
    const [pickedTermId, setPickedTermId] = useState<string | null>(null);

    const terms = cumulative.data?.data?.terms ?? [];
    // Default to the latest published term (history is sorted oldest -> newest)
    const selectedTermId = pickedTermId ?? terms[terms.length - 1]?.termId ?? null;

    const termResult = useMyTermResult(selectedTermId);

    return (
        <div className="space-y-6 p-4 lg:p-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Results &amp; Grades</h1>
                <p className="mt-1 text-sm text-muted-foreground">Only published results are shown here.</p>
            </div>

            {cumulative.isPending && (
                <>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
                    </div>
                    <Skeleton className="h-64" />
                </>
            )}

            {/* Backend answers 404 "No published results yet" until the first term is published */}
            {cumulative.isError && (
                <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
                    <p className="font-semibold text-foreground">No results published yet</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Your results will appear here once the university publishes them for a completed term.
                    </p>
                </div>
            )}

            {cumulative.data?.data && (
                <>
                    <CumulativeSummary data={cumulative.data.data} />

                    <section className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-base font-semibold text-foreground">
                                {termResult.data?.data?.term.name ?? "Term Result"}
                            </h2>
                            <select
                                value={selectedTermId ?? ""}
                                onChange={(e) => setPickedTermId(e.target.value)}
                                aria-label="Select term"
                                className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand"
                            >
                                {[...terms].reverse().map((t) => (
                                    <option key={t.termId} value={t.termId}>{t.termName}</option>
                                ))}
                            </select>
                        </div>

                        {termResult.isPending && <Skeleton className="h-64" />}
                        {termResult.isError && (
                            <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                Could not load this term&apos;s result.
                            </p>
                        )}
                        {termResult.data?.data && <TermResultTable result={termResult.data.data} />}
                    </section>

                    <TermHistory terms={terms} selectedTermId={selectedTermId} onSelect={setPickedTermId} />
                </>
            )}
        </div>
    );
}