"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { DataPagination } from "@/components/shared/customePagination";
import { useQueryFilter } from "@/hooks/queries.hook";
import type { IDisciplineReview, IReviewStudent, ReviewStatusFilter } from "@/types/resultReview.types";
import ReviewFilters, { REVIEW_LIMIT } from "./review-filters";
import ReviewStatusBadge from "./review-status-badge";
import TeacherContact from "./teacher-contact";

const FILTERS: { value: ReviewStatusFilter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "READY", label: "Ready to approve" },
    { value: "PENDING", label: "To review" },
    { value: "RETURNED", label: "Returned" },
    { value: "APPROVED", label: "Approved" },
];

const mark = (value: number | null) => (value === null ? "–" : value);

/** Used by staff (with actions) and by the super admin (read only) */
export default function StudentResultList({
    review,
    isFetching,
    renderActions,
}: {
    review: IDisciplineReview;
    isFetching: boolean;
    renderActions?: (student: IReviewStudent) => ReactNode;
}) {
    const { getQuery, updateQueries } = useQueryFilter();
    const [openId, setOpenId] = useState<string | null>(null);

    const { students, statusCounts, meta } = review;
    const status = getQuery("status");
    const filter = FILTERS.find(({ value }) => value === status)?.value ?? "ALL";

    return (
        <div className="space-y-4">
            <ReviewFilters options={review.filterOptions} />

            <section
                aria-busy={isFetching}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
            >
                <div className="flex flex-wrap gap-2 border-b border-border p-4">
                    {FILTERS.map(({ value, label }) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={filter === value}
                            onClick={() => updateQueries({ status: value === "ALL" ? null : value, page: null })}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${filter === value
                                ? "bg-primary text-white"
                                : "bg-muted text-muted-foreground hover:bg-slate-200"
                                }`}
                        >
                            {label} <span className="tabular-nums">{statusCounts[value]}</span>
                        </button>
                    ))}
                </div>

                {students.length === 0 && (
                    <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                        No students match the search and filters.
                    </p>
                )}

                <ul className="divide-y divide-border">
                    {students.map((student) => {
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
                                            {[
                                                student.studentId,
                                                student.academicYear,
                                                student.academicTerm,
                                                student.admissionSession && `Session ${student.admissionSession}`,
                                            ]
                                                .filter(Boolean)
                                                .join(" · ")}
                                        </span>
                                        <MatchedCourses student={student} />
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

            <DataPagination
                totalItems={meta.total}
                defaultLimit={REVIEW_LIMIT}
                itemLabel="students"
                isLoading={isFetching}
                syncUrl
            />
        </div>
    );
}

/** The courses that were searched for, with the mark, so nobody has to open each student */
function MatchedCourses({ student }: { student: IReviewStudent }) {
    const courses = student.courses.filter((course) =>
        student.matchedCourseCodes.includes(course.courseCode),
    );
    if (!courses.length) return null;

    return (
        <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {courses.map((course) => (
                <span key={course.courseCode} className="text-foreground">
                    <span className="font-semibold text-primary">{course.courseCode}</span>{" "}
                    {course.isFinalized ? (
                        <span className="tabular-nums">
                            {course.totalMarks} marks, {course.letterGrade}
                        </span>
                    ) : (
                        <span className="text-amber-700">
                            {course.returnRemarks ? "Back with the teacher" : "Not finalized"}
                        </span>
                    )}
                </span>
            ))}
        </span>
    );
}

function CourseTable({ student }: { student: IReviewStudent }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[920px] text-sm">
                <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-2.5 font-semibold">Course</th>
                        <th className="px-3 py-2.5 font-semibold">Teacher</th>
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
                        <tr
                            key={course.resultId ?? course.courseCode}
                            className={student.matchedCourseCodes.includes(course.courseCode) ? "bg-secondary" : undefined}
                        >
                            <td className="px-4 py-3">
                                <span className="block font-semibold text-foreground">{course.courseCode}</span>
                                <span className="block text-xs text-muted-foreground">{course.title}</span>
                            </td>
                            <td className="px-3 py-3">
                                <TeacherContact course={course} student={student} />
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
