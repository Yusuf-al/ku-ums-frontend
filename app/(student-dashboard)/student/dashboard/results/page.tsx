"use client";

import { useState } from "react";


import { useMyCumulativeResult, useMyTermResult } from "@/hooks/termResult.hook";
import { CumulativeSummary } from "../../_components/termResult/cumulative-summary";
import { TermResultTable } from "../../_components/termResult/term-result-table";
import { TermHistory } from "../../_components/termResult/term-history";

function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse rounded-2xl bg-slate-100 ${className}`} />;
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
                <h1 className="text-xl font-bold text-[#123B59]">Results &amp; Grades</h1>
                <p className="mt-1 text-sm text-slate-500">Only published results are shown here.</p>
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
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <p className="font-semibold text-[#123B59]">No results published yet</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Your results will appear here once the university publishes them for a completed term.
                    </p>
                </div>
            )}

            {cumulative.data?.data && (
                <>
                    <CumulativeSummary data={cumulative.data.data} />

                    <section className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-base font-semibold text-[#123B59]">
                                {termResult.data?.data?.term.name ?? "Term Result"}
                            </h2>
                            <select
                                value={selectedTermId ?? ""}
                                onChange={(e) => setPickedTermId(e.target.value)}
                                aria-label="Select term"
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]"
                            >
                                {[...terms].reverse().map((t) => (
                                    <option key={t.termId} value={t.termId}>{t.termName}</option>
                                ))}
                            </select>
                        </div>

                        {termResult.isPending && <Skeleton className="h-64" />}
                        {termResult.isError && (
                            <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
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