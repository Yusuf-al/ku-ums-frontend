"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Info, Loader2, Lock, Save, X } from "lucide-react";
import { ICourseAttendanceStudent } from "@/types/attendance.types";



export interface ReviewRow {
    attendance: ICourseAttendanceStudent;
    /** Marks to be written into the marks table (already scaled to the assessment max) */
    marks: number;
    /** Marks currently saved for this student (null = nothing saved yet) */
    currentMarks: number | null;
    /** Row cannot be applied */
    skipReason: "FINALIZED" | "NOT_IN_ASSESSMENT" | null;
    /** Row will be included in the submission */
    willApply: boolean;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rows: ReviewRow[];
    maxMarks: number;
    /** attendance scale max (e.g. 10) – shown when it differs from the assessment max */
    attendanceMaxMarks: number;
    averageAttendance: number;
    onConfirm: () => void;
    isSaving: boolean;
}

const HEADERS = ["#", "Student", "UID", "Present / Total", "Attendance", "Marks", ""];

export default function AttendanceReviewDialog({
    open,
    onOpenChange,
    rows,
    maxMarks,
    attendanceMaxMarks,
    averageAttendance,
    onConfirm,
    isSaving,
}: Props) {
    // Close on Escape + lock page scroll while open
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !isSaving) onOpenChange(false);
        };
        const previousOverflow = document.body.style.overflow;

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [open, isSaving, onOpenChange]);

    if (!open || typeof document === "undefined") return null;

    const applyCount = rows.filter((row) => row.willApply).length;
    const scaled = maxMarks !== attendanceMaxMarks;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            onMouseDown={(event) => {
                // backdrop click closes (only when the click starts on the backdrop itself)
                if (event.target === event.currentTarget && !isSaving) onOpenChange(false);
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="attendance-review-title"
                className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
                    <div>
                        <h2 id="attendance-review-title" className="text-lg font-bold text-slate-900">
                            Review attendance marks
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Calculated from PRESENT / ABSENT sessions only. Average attendance:{" "}
                            <span className="font-semibold text-slate-700">{averageAttendance}%</span>.
                            Check the values, then apply them to the marks table.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={isSaving}
                        aria-label="Close"
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                {scaled && (
                    <div className="flex items-start gap-2 border-b border-sky-200 bg-sky-50 px-6 py-2.5 text-xs font-medium text-sky-800">
                        <Info className="mt-0.5 size-4 shrink-0" />
                        Attendance marks are calculated out of {attendanceMaxMarks} and scaled to this
                        assessment&apos;s maximum of {maxMarks}.
                    </div>
                )}

                {/* Table */}
                <div className="min-h-0 flex-1 overflow-auto">
                    <table className="w-full min-w-[720px] border-collapse text-sm">
                        <thead className="sticky top-0 border-b border-slate-100 bg-slate-50">
                            <tr>
                                {HEADERS.map((label, index) => (
                                    <th
                                        key={index}
                                        className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500"
                                    >
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {rows.map(({ attendance, marks, currentMarks, skipReason, willApply }, index) => (
                                <tr
                                    key={attendance.studentId}
                                    className={skipReason ? "bg-slate-50/70 text-slate-400" : ""}
                                >
                                    <td className="px-4 py-2.5 text-xs font-semibold text-slate-400">
                                        {index + 1}
                                    </td>
                                    <td className="px-4 py-2.5 font-semibold">{attendance.name}</td>
                                    <td className="px-4 py-2.5 font-mono text-xs">{attendance.studentCode}</td>
                                    <td className="px-4 py-2.5">
                                        {attendance.totalConductedLectures === 0 ? (
                                            <span className="text-xs font-semibold text-amber-600">
                                                No marked sessions
                                            </span>
                                        ) : (
                                            `${attendance.totalPresent} / ${attendance.totalConductedLectures}`
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5 font-semibold">
                                        {attendance.attendancePercentage}%
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <span className="font-bold text-slate-900">{marks}</span>
                                        <span className="text-xs text-slate-400"> / {maxMarks}</span>
                                        {willApply && currentMarks !== null && (
                                            <span className="ml-2 text-xs text-amber-600">
                                                (was {currentMarks})
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {skipReason === "FINALIZED" ? (
                                            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-wide">
                                                <Lock className="size-3" /> Finalized – skipped
                                            </span>
                                        ) : skipReason === "NOT_IN_ASSESSMENT" ? (
                                            <span className="whitespace-nowrap text-[11px] font-bold uppercase tracking-wide">
                                                Not in list – skipped
                                            </span>
                                        ) : !willApply ? (
                                            <span className="whitespace-nowrap text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                                Unchanged
                                            </span>
                                        ) : null}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={isSaving}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isSaving || applyCount === 0}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#075477] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0088C2] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSaving ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <Save className="size-4" />
                        )}
                        {applyCount === 0 ? "Nothing to update" : `Apply marks (${applyCount})`}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}