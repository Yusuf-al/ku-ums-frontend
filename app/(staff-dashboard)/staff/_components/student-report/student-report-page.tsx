"use client";

import { Suspense, useState } from "react";

import { DataPagination } from "@/components/shared/customePagination";
import ReviewFilters, { REVIEW_LIMIT, useReviewQuery } from "@/components/shared/result-review/review-filters";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import { useQueryFilter } from "@/hooks/queries.hook";
import { useStudentReport } from "@/hooks/studentReport.hook";
import { getApiError } from "@/lib/profile.utils";
import type { IReportStudent, IStudentReport, StudentReportTab } from "@/types/studentReport.types";
import NotifyStudentDialog from "./notify-student-dialog";
import StudentReportList from "./student-report-list";

const TABS: { value: StudentReportTab; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "AT_RISK", label: "At risk" },
    { value: "LOW_ATTENDANCE", label: "Low attendance" },
    { value: "WEAK_ASSESSMENT", label: "Weak CT" },
    { value: "WATCH", label: "Watch" },
    { value: "ON_TRACK", label: "On track" },
    { value: "NO_DATA", label: "No data yet" },
];

interface Props {
    /** Where the student profiles are; null = this user cannot open them */
    studentsHref: string | null;
}

/** Shared by the staff portal and, for discipline heads, the teacher portal */
export default function StudentReportPage({ studentsHref }: Props) {
    // The filters live in the URL
    return (
        <Suspense>
            <StudentReport studentsHref={studentsHref} />
        </Suspense>
    );
}

function StudentReport({ studentsHref }: Props) {
    // Same filters as the result review: year, term, admission session, course and search
    const { data: report, isPending, isFetching, error } = useStudentReport(useReviewQuery());

    return (
        <main className="container mx-auto space-y-6 p-4 md:p-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    Attendance &amp; Performance Report
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {report?.term
                        ? `Registered students of your discipline in ${report.term.name}, ${report.term.academicSession}. Students who need help come first.`
                        : "Registered students of your discipline in the current term."}
                </p>
            </div>

            {isPending && <ReviewNotice tone="neutral">Loading the report...</ReviewNotice>}
            {error && <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>}
            {report && !report.term && (
                <ReviewNotice tone="neutral">
                    There is no active term. The report of a completed term is deleted; its published results
                    are on the student profiles.
                </ReviewNotice>
            )}
            {report?.term && <Report report={report} isFetching={isFetching} studentsHref={studentsHref} />}
        </main>
    );
}

interface ReportProps extends Props {
    report: IStudentReport;
    isFetching: boolean;
}

function Report({ report, isFetching, studentsHref }: ReportProps) {
    const { getQuery, updateQueries } = useQueryFilter();
    const [notifying, setNotifying] = useState<IReportStudent | null>(null);

    const status = getQuery("status");
    const tab = TABS.find(({ value }) => value === status)?.value ?? "ALL";

    return (
        <div className="space-y-4">
            <ReviewFilters options={report.filterOptions} />

            <section
                aria-busy={isFetching}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
            >
                <div className="flex flex-wrap gap-2 border-b border-border p-4">
                    {TABS.map(({ value, label }) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={tab === value}
                            onClick={() => updateQueries({ status: value === "ALL" ? null : value, page: null })}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${tab === value
                                ? "bg-primary text-white"
                                : "bg-muted text-muted-foreground hover:bg-slate-200"
                                }`}
                        >
                            {label} <span className="tabular-nums">{report.statusCounts[value]}</span>
                        </button>
                    ))}
                </div>

                {report.students.length ? (
                    <StudentReportList
                        students={report.students}
                        studentsHref={studentsHref}
                        onNotify={setNotifying}
                    />
                ) : (
                    <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                        {report.filterOptions.academicYears.length
                            ? "No students match the search and filters."
                            : "No student of your discipline has registered for this term yet."}
                    </p>
                )}
            </section>

            <DataPagination
                totalItems={report.meta.total}
                defaultLimit={REVIEW_LIMIT}
                itemLabel="students"
                isLoading={isFetching}
                syncUrl
            />

            <p className="text-xs leading-5 text-muted-foreground">
                At risk: attendance below 75% or CT marks below 40% in at least one course. Watch: attendance up to
                85% or CT marks below 60%. CT marks count the best assessment of each section, and a section counts
                once its first marks are entered.
            </p>

            {notifying && (
                <NotifyStudentDialog student={notifying} onClose={() => setNotifying(null)} />
            )}
        </div>
    );
}
