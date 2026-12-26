"use client";

import { AlertTriangle, Lock, UsersRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { getInitials, getSectionLabel } from "@/lib/assesment.utils";
import { ICourseResultRow, isFinalizeBlocked, RESULT_FLAGS, WEIGHTS } from "@/types/result.types";


interface Props {
    rows: ICourseResultRow[];
}

const hasMissingFinal = (row: ICourseResultRow) =>
    row.warnings.includes(RESULT_FLAGS.MISSING_FINAL_EXAM);

/** Human-readable warnings only (hide the machine flags) */
const readableWarnings = (row: ICourseResultRow) =>
    row.warnings.filter((w) => !(Object.values(RESULT_FLAGS) as string[]).includes(w));

export default function CourseResultTable({ rows }: Props) {
    return (
        <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-0">
                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                        <UsersRound className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-900">Student results</h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Final exam /{WEIGHTS.FINAL_EXAM} · Attendance /{WEIGHTS.ATTENDANCE} ·
                            Assessments (average of each section&apos;s best) /{WEIGHTS.ASSESSMENT} · Total /{WEIGHTS.TOTAL}
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[980px] border-collapse text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50/80">
                            <tr>
                                <th className={headCell}>#</th>
                                <th className={headCell}>Student</th>
                                <th className={headCell}>UID</th>
                                <th className={headCell}>Final exam /{WEIGHTS.FINAL_EXAM}</th>
                                <th className={headCell}>Attendance /{WEIGHTS.ATTENDANCE}</th>
                                <th className={headCell}>Assessments /{WEIGHTS.ASSESSMENT}</th>
                                <th className={headCell}>Total /{WEIGHTS.TOTAL}</th>
                                <th className={headCell}>Grade</th>
                                <th className={headCell}>Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {rows.map((row, index) => {
                                const missingFinal = hasMissingFinal(row);
                                const warnings = readableWarnings(row);
                                const failed = row.gradePoint <= 0;

                                return (
                                    <tr
                                        key={row.studentId}
                                        className="align-top transition-colors hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-3 text-xs font-semibold text-slate-400">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E5F7FD] text-xs font-bold text-[#007FAE]">
                                                    {getInitials(row.studentName)}
                                                </span>
                                                <span className="font-semibold text-slate-800">
                                                    {row.studentName}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-5 py-3 font-mono text-xs text-slate-500">
                                            {row.studentUID}
                                        </td>

                                        <td className="px-5 py-3">
                                            {missingFinal ? (
                                                <span className="text-xs font-semibold text-amber-600">
                                                    Not entered
                                                </span>
                                            ) : (
                                                <span className="font-semibold text-slate-800">
                                                    {row.finalExamMarks.toFixed(2)}
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-5 py-3">
                                            <span className="font-semibold text-slate-800">
                                                {row.attendance.marks}
                                            </span>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {row.attendance.totalCounted === 0
                                                    ? "No marked sessions"
                                                    : `${row.attendance.percentage}% (${row.attendance.attended}/${row.attendance.totalCounted})`}
                                            </p>
                                        </td>

                                        <td className="px-5 py-3">
                                            <span className="font-semibold text-slate-800">
                                                {row.assessmentMarks.toFixed(2)}
                                            </span>
                                            <div className="mt-0.5 space-y-0.5 text-xs text-slate-500">
                                                {row.sectionScores.map((score) => {
                                                    const item = row.assessments.find(
                                                        (a) => a.componentId === score.componentId
                                                    );

                                                    return (
                                                        <p
                                                            key={score.section}
                                                            className={item ? "" : "font-semibold text-amber-600"}
                                                        >
                                                            {getSectionLabel(null, score.section)}:{" "}
                                                            {item
                                                                ? `${score.scaledMarks} (${item.name} ${item.obtained}/${item.maxMarks})`
                                                                : "no mark, counts as 0"}
                                                        </p>
                                                    );
                                                })}
                                            </div>
                                        </td>

                                        <td className="px-5 py-3 text-base font-bold text-slate-900">
                                            {row.totalMarks.toFixed(2)}
                                        </td>

                                        <td className="px-5 py-3">
                                            <span
                                                className={`font-bold ${failed ? "text-red-600" : "text-slate-900"}`}
                                            >
                                                {row.letterGrade}
                                            </span>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                GP {row.gradePoint.toFixed(2)} · {row.creditsEarned} cr
                                            </p>
                                        </td>

                                        <td className="px-5 py-3">
                                            <StatusBadge row={row} />
                                            {warnings.length > 0 && (
                                                <p
                                                    className="mt-1.5 flex max-w-[180px] items-start gap-1 text-[11px] text-slate-500"
                                                    title={warnings.join("\n")}
                                                >
                                                    <AlertTriangle className="mt-0.5 size-3 shrink-0 text-amber-500" />
                                                    <span className="line-clamp-2">{warnings[0]}</span>
                                                </p>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}

function StatusBadge({ row }: { row: ICourseResultRow }) {
    if (row.isFinalized) {
        return (
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-600 ring-1 ring-inset ring-slate-500/25">
                <Lock className="size-3" />
                Finalized
            </span>
        );
    }
    if (isFinalizeBlocked(row)) {
        return (
            <span className="inline-flex whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-600/25">
                Incomplete
            </span>
        );
    }
    return (
        <span className="inline-flex whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700 ring-1 ring-inset ring-emerald-600/25">
            Ready
        </span>
    );
}

const headCell =
    "px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500";