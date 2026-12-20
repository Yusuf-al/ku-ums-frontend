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
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-4 py-3">
                <h3 className="text-sm font-semibold text-[#123B59]">Term-wise History</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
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
                                    className={`cursor-pointer border-t border-slate-100 transition hover:bg-slate-50 ${active ? "bg-[#E8F7FD]" : ""}`}
                                >
                                    <td className="px-4 py-3 font-medium text-slate-800">{t.termName}</td>
                                    <td className="px-4 py-3 text-center">{t.creditsAttempted}</td>
                                    <td className="px-4 py-3 text-center">{t.creditsEarned}</td>
                                    <td className="px-4 py-3 text-center">{t.termGpa.toFixed(2)}</td>
                                    <td className="px-4 py-3 text-center font-semibold text-[#007FAE]">{t.cumulativeGpa.toFixed(2)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}