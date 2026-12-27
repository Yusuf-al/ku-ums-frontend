"use client";

import { ITermHistoryItem } from "@/types/termResult.types";



export function TermHistory({
    terms,
    selectedTermId,
    onSelect,
}: {
    terms: ITermHistoryItem[];
    selectedTermId: string | null;
    onSelect: (termId: string) => void;
}) {
    return (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="border-b border-border px-4 py-3">
                <h3 className="text-sm font-semibold text-foreground">Term-wise History</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-muted/50 text-left text-xs text-muted-foreground">
                            <th className="px-4 py-2">Term</th>
                            <th className="px-4 py-2 text-center">Credits</th>
                            <th className="px-4 py-2 text-center">Earned</th>
                            <th className="px-4 py-2 text-center">GPA</th>
                            <th className="px-4 py-2 text-center">CGPA</th>
                        </tr>
                    </thead>
                    <tbody>
                        {terms.map((t) => {
                            const active = t.termId === selectedTermId;
                            return (
                                <tr
                                    key={t.termId}
                                    onClick={() => onSelect(t.termId)}
                                    className={`cursor-pointer border-t border-border transition hover:bg-muted/50 ${active ? "bg-secondary" : ""}`}
                                >
                                    <td className="px-4 py-3 font-medium text-foreground">{t.termName}</td>
                                    <td className="px-4 py-3 text-center">{t.creditsAttempted}</td>
                                    <td className="px-4 py-3 text-center">{t.creditsEarned}</td>
                                    <td className="px-4 py-3 text-center">{t.termGpa.toFixed(2)}</td>
                                    <td className="px-4 py-3 text-center font-semibold text-primary">{t.cumulativeGpa.toFixed(2)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}