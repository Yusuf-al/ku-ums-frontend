"use client";

import { Fragment, useState } from "react";
import { ChevronDown } from "lucide-react";
import { getSectionLabel } from "@/lib/assesment.utils";
import { ICourseResult, ITermResult } from "@/types/termResult.types";


const fmt = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toFixed(2));

function AssessmentBreakdown({ course }: { course: ICourseResult }) {
    const items = course.assessments ?? [];

    if (items.length === 0 && course.finalExamMarks === null) {
        return <p className="px-2 py-2 text-xs text-slate-400">No assessment breakdown available.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-xs">
                <thead>
                    <tr className="text-left text-slate-500">
                        <th className="px-2 py-1.5 font-medium">Assessment</th>
                        <th className="px-2 py-1.5 font-medium">Type</th>
                        <th className="px-2 py-1.5 text-center font-medium">Section</th>
                        <th className="px-2 py-1.5 text-center font-medium">Marks</th>
                        <th className="px-2 py-1.5 font-medium">Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((a) => (
                        <tr key={a.id} className="border-t border-slate-200/70">
                            <td className="px-2 py-1.5 text-slate-800">{a.name}</td>
                            <td className="px-2 py-1.5 text-slate-500">{a.type.replace(/_/g, " ")}</td>
                            <td className="px-2 py-1.5 text-center text-slate-600">{getSectionLabel(a.type, a.section)}</td>
                            <td className="px-2 py-1.5 text-center font-medium text-slate-800">
                                {a.marksObtained ?? "—"} <span className="font-normal text-slate-400">/ {a.maxMarks}</span>
                            </td>
                            <td className="px-2 py-1.5 text-slate-500">{a.remarks ?? "—"}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="border-t border-slate-200/70">
                        <td colSpan={3} className="px-2 py-1.5 text-slate-800">Attendance</td>
                        <td className="px-2 py-1.5 text-center font-medium text-slate-800">
                            {course.attendanceMarks ?? "—"} <span className="font-normal text-slate-400">/ 10</span>
                        </td>
                        <td />
                    </tr>
                    <tr className="border-t border-slate-200/70">
                        <td colSpan={3} className="px-2 py-1.5 text-slate-800">Final exam</td>
                        <td className="px-2 py-1.5 text-center font-medium text-slate-800">
                            {course.finalExamMarks ?? "—"} <span className="font-normal text-slate-400">/ 60</span>
                        </td>
                        <td />
                    </tr>
                    <tr className="border-t border-slate-300">
                        <td colSpan={3} className="px-2 py-1.5 font-semibold text-[#123B59]">Total marks</td>
                        <td className="px-2 py-1.5 text-center font-semibold text-[#123B59]">{course.totalMarks ?? "—"}</td>
                        <td />
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}

export function TermResultTable({ result }: { result: ITermResult }) {
    const { courses, summary } = result;
    const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
    const [openId, setOpenId] = useState<string | null>(null);

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-[#00AEEF] text-left text-white">
                            <th className="px-4 py-3 font-semibold">SN</th>
                            <th className="px-4 py-3 font-semibold">Course Title</th>
                            <th className="px-4 py-3 text-center font-semibold">Cr.</th>
                            <th className="px-4 py-3 text-center font-semibold">GPA</th>
                            <th className="px-4 py-3 text-center font-semibold">Grade</th>
                            <th className="w-10 px-2 py-3" aria-label="Details" />
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map((c, i) => {
                            const isOpen = openId === c.id;
                            return (
                                <Fragment key={c.id}>
                                    <tr
                                        onClick={() => setOpenId(isOpen ? null : c.id)}
                                        className="cursor-pointer border-b border-slate-100 transition hover:bg-slate-50"
                                    >
                                        <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                                        <td className="px-4 py-3 text-slate-800">
                                            <span className="font-medium">{c.courseCode}</span> {c.title}
                                        </td>
                                        <td className="px-4 py-3 text-center text-slate-700">{c.credits}</td>
                                        <td className="px-4 py-3 text-center text-slate-700">{c.gradePoint ?? "—"}</td>
                                        <td className="px-4 py-3 text-center font-semibold text-[#007FAE]">{c.letterGrade ?? "—"}</td>
                                        <td className="px-2 py-3 text-slate-400">
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                aria-label={`Toggle ${c.courseCode} assessment breakdown`}
                                                className="rounded p-1"
                                            >
                                                <ChevronDown size={16} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                                            </button>
                                        </td>
                                    </tr>
                                    {isOpen && (
                                        <tr className="border-b border-slate-100 bg-slate-50/70">
                                            <td />
                                            <td colSpan={5} className="px-4 py-3">
                                                <AssessmentBreakdown course={c} />
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="flex flex-wrap items-center gap-x-10 gap-y-2 bg-[#F2F9FC] px-4 py-4 text-sm">
                <p>
                    <span className="font-semibold text-[#123B59]">Total Credit Hours:</span>{" "}
                    <span className="ml-2 text-slate-700">{summary.creditsAttempted ?? totalCredits}</span>
                </p>
                <p>
                    <span className="font-semibold text-[#123B59]">Semester GPA:</span>{" "}
                    <span className="ml-2 text-slate-700">{fmt(summary.termGpa)}</span>
                </p>
                <p>
                    <span className="font-semibold text-[#123B59]">CGPA (as of this term):</span>{" "}
                    <span className="ml-2 text-slate-700">{fmt(summary.cumulativeGpa)}</span>
                </p>
            </div>
        </div>
    );
}