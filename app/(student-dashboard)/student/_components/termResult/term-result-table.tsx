"use client";

import { Fragment, useState } from "react";
import { ChevronDown } from "lucide-react";
import { getSectionLabel } from "@/lib/assesment.utils";
import { ICourseResult, ITermResult } from "@/types/termResult.types";


const fmt = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toFixed(2));

function AssessmentBreakdown({ course }: { course: ICourseResult }) {
    const items = course.assessments ?? [];

    if (items.length === 0 && course.finalExamMarks === null) {
        return <p className="px-2 py-2 text-xs text-muted-foreground/70">No assessment breakdown available.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-xs">
                <thead>
                    <tr className="text-left text-muted-foreground">
                        <th className="px-2 py-1.5 font-medium">Assessment</th>
                        <th className="px-2 py-1.5 font-medium">Type</th>
                        <th className="px-2 py-1.5 text-center font-medium">Section</th>
                        <th className="px-2 py-1.5 text-center font-medium">Marks</th>
                        <th className="px-2 py-1.5 font-medium">Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((a) => (
                        <tr key={a.id} className="border-t border-border">
                            <td className="px-2 py-1.5 text-foreground">{a.name}</td>
                            <td className="px-2 py-1.5 text-muted-foreground">{a.type.replace(/_/g, " ")}</td>
                            <td className="px-2 py-1.5 text-center text-muted-foreground">{getSectionLabel(a.type, a.section)}</td>
                            <td className="px-2 py-1.5 text-center font-medium text-foreground">
                                {a.marksObtained ?? "—"} <span className="font-normal text-muted-foreground/70">/ {a.maxMarks}</span>
                            </td>
                            <td className="px-2 py-1.5 text-muted-foreground">{a.remarks ?? "—"}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="border-t border-border">
                        <td colSpan={3} className="px-2 py-1.5 text-foreground">Attendance</td>
                        <td className="px-2 py-1.5 text-center font-medium text-foreground">
                            {course.attendanceMarks ?? "—"} <span className="font-normal text-muted-foreground/70">/ 10</span>
                        </td>
                        <td />
                    </tr>
                    <tr className="border-t border-border">
                        <td colSpan={3} className="px-2 py-1.5 text-foreground">Final exam</td>
                        <td className="px-2 py-1.5 text-center font-medium text-foreground">
                            {course.finalExamMarks ?? "—"} <span className="font-normal text-muted-foreground/70">/ 60</span>
                        </td>
                        <td />
                    </tr>
                    <tr className="border-t border-border">
                        <td colSpan={3} className="px-2 py-1.5 font-semibold text-foreground">Total marks</td>
                        <td className="px-2 py-1.5 text-center font-semibold text-foreground">{course.totalMarks ?? "—"}</td>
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
        <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-primary text-left text-white">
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
                                        className="cursor-pointer border-b border-border transition hover:bg-muted/50"
                                    >
                                        <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                                        <td className="px-4 py-3 text-foreground">
                                            <span className="font-medium">{c.courseCode}</span> {c.title}
                                        </td>
                                        <td className="px-4 py-3 text-center text-foreground">{c.credits}</td>
                                        <td className="px-4 py-3 text-center text-foreground">{c.gradePoint ?? "—"}</td>
                                        <td className="px-4 py-3 text-center font-semibold text-primary">{c.letterGrade ?? "—"}</td>
                                        <td className="px-2 py-3 text-muted-foreground/70">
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
                                        <tr className="border-b border-border bg-muted/50">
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

            <div className="flex flex-wrap items-center gap-x-10 gap-y-2 bg-secondary px-4 py-4 text-sm">
                <p>
                    <span className="font-semibold text-foreground">Total Credit Hours:</span>{" "}
                    <span className="ml-2 text-foreground">{summary.creditsAttempted ?? totalCredits}</span>
                </p>
                <p>
                    <span className="font-semibold text-foreground">Semester GPA:</span>{" "}
                    <span className="ml-2 text-foreground">{fmt(summary.termGpa)}</span>
                </p>
                <p>
                    <span className="font-semibold text-foreground">CGPA (as of this term):</span>{" "}
                    <span className="ml-2 text-foreground">{fmt(summary.cumulativeGpa)}</span>
                </p>
            </div>
        </div>
    );
}