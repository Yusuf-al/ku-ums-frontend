"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Search } from "lucide-react";

import type { IReviewStudent, ResultReviewStatus } from "@/types/resultReview.types";
import ReviewStatusBadge from "./review-status-badge";

type StatusFilter = "ALL" | ResultReviewStatus;

const FILTERS: { value: StatusFilter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "PENDING", label: "To review" },
    { value: "RETURNED", label: "Returned" },
    { value: "APPROVED", label: "Approved" },
];

const mark = (value: number | null) => (value === null ? "–" : value);

/** Used by staff (with actions) and by the super admin (read only) */
export default function StudentResultList({
    students,
    renderActions,
}: {
    students: IReviewStudent[];
    renderActions?: (student: IReviewStudent) => ReactNode;
}) {
    const [filter, setFilter] = useState<StatusFilter>("ALL");
    const [search, setSearch] = useState("");
    const [openId, setOpenId] = useState<string | null>(null);

    const keyword = search.trim().toLowerCase();
    const visible = students.filter(
        (student) =>
            (filter === "ALL" || student.reviewStatus === filter) &&
            `${student.name} ${student.studentId}`.toLowerCase().includes(keyword),
    );

    return (
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                    {FILTERS.map(({ value, label }) => {
                        const count =
                            value === "ALL"
                                ? students.length
                                : students.filter((s) => s.reviewStatus === value).length;
                        return (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={filter === value}
                                onClick={() => setFilter(value)}
                                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${filter === value
                                    ? "bg-primary text-white"
                                    : "bg-muted text-muted-foreground hover:bg-slate-200"
                                    }`}
                            >
                                {label} <span className="tabular-nums">{count}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="relative w-full lg:w-72">
                    <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name or student ID"
                        className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand/40"
                    />
                </div>
            </div>

            {visible.length === 0 && (
                <p className="px-5 py-10 text-center text-sm text-muted-foreground">No students found.</p>
            )}

            <ul className="divide-y divide-border">
                {visible.map((student) => {
                    const isOpen = openId === student.enrollmentId;
                    const finalized = student.courses.filter((c) => c.isFinalized).length;

                    return (
                        <li key={student.enrollmentId}>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => setOpenId(isOpen ? null : student.enrollmentId)}
                                className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 text-left transition hover:bg-muted/50"
                            >
                                <span className="min-w-0 flex-1 basis-48">
                                    <span className="block text-sm font-semibold text-foreground">{student.name}</span>
                                    <span className="mt-0.5 block text-xs text-muted-foreground">
                                        {[student.studentId, student.academicYear, student.academicTerm]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </span>
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {finalized}/{student.courses.length} courses finalized
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Term GPA{" "}
                                    <span className="font-semibold tabular-nums text-foreground">
                                        {student.termGpa?.toFixed(2) ?? "–"}
                                    </span>
                                </span>
                                <ReviewStatusBadge status={student.reviewStatus} />
                                <ChevronDown
                                    className={`size-4 text-muted-foreground/70 transition-transform ${isOpen ? "rotate-180" : ""}`}
                                />
                            </button>

                            {isOpen && (
                                <div className="space-y-4 bg-muted/50 px-5 pb-5 pt-1">
                                    <CourseTable student={student} />

                                    {student.reviewedBy && (
                                        <p className="text-xs text-muted-foreground">
                                            {student.reviewStatus === "RETURNED" ? "Returned" : "Approved"} by{" "}
                                            {student.reviewedBy}
                                            {student.remarks && <>: “{student.remarks}”</>}
                                        </p>
                                    )}

                                    {renderActions?.(student)}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

function CourseTable({ student }: { student: IReviewStudent }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-2.5 font-semibold">Course</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Credits</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Attendance /10</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Assessments /30</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Final exam /60</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Total</th>
                        <th className="px-4 py-2.5 font-semibold">Grade</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border tabular-nums">
                    {student.courses.map((course) => (
                        <tr key={course.resultId ?? course.courseCode}>
                            <td className="px-4 py-3">
                                <span className="block font-semibold text-foreground">{course.courseCode}</span>
                                <span className="block text-xs text-muted-foreground">{course.title}</span>
                            </td>
                            <td className="px-3 py-3 text-right">{course.credits}</td>
                            <td className="px-3 py-3 text-right">{mark(course.attendanceMarks)}</td>
                            <td className="px-3 py-3 text-right">{mark(course.assessmentMarks)}</td>
                            <td className="px-3 py-3 text-right">{mark(course.finalExamMarks)}</td>
                            <td className="px-3 py-3 text-right font-semibold">{mark(course.totalMarks)}</td>
                            <td className="px-4 py-3">
                                {course.isFinalized ? (
                                    <span className="font-semibold">
                                        {course.letterGrade}{" "}
                                        <span className="font-normal text-muted-foreground">
                                            ({course.gradePoint?.toFixed(2)})
                                        </span>
                                    </span>
                                ) : (
                                    <span className="text-xs text-amber-700">
                                        {course.returnRemarks ? "Back with the teacher" : "Not finalized"}
                                    </span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
