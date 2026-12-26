import Link from "next/link";
import {
    AlertTriangle,
    ArrowRight,
    Building2,
    CalendarRange,
    CheckCircle2,
    ClipboardList,
    GraduationCap,
    Info,
} from "lucide-react";

import InstructorList from "./instructor-list";
import { IRegisteredCourse } from "@/types/course.types";
import { getSectionLabel } from "@/lib/assesment.utils";

const STATUS_STYLES: Record<string, string> = {
    PLANNED: "bg-sky-50 text-sky-700 ring-sky-600/25",
    ONGOING: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
    COMPLETED: "bg-slate-100 text-slate-600 ring-slate-500/25",
    CANCELLED: "bg-red-50 text-red-700 ring-red-600/25",
};

const ASSESSMENT_STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
    PLANNED: { pill: "bg-sky-50 text-sky-700 ring-sky-600/25", dot: "bg-sky-500" },
    IN_PROGRESS: { pill: "bg-amber-50 text-amber-700 ring-amber-600/25", dot: "bg-amber-500" },
    COMPLETED: { pill: "bg-emerald-50 text-emerald-700 ring-emerald-600/25", dot: "bg-emerald-500" },
    CANCELLED: { pill: "bg-red-50 text-red-700 ring-red-600/25", dot: "bg-red-500" },
};

const DEFAULT_ASSESSMENT_STYLE = {
    pill: "bg-slate-100 text-slate-600 ring-slate-500/25",
    dot: "bg-slate-400",
};

const MAX_VISIBLE_ASSESSMENTS = 3;

const formatStatus = (status: string) =>
    status.charAt(0) + status.slice(1).toLowerCase();

const formatAssessmentStatus = (status: string) =>
    status
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

// Still needed for `credit`, which can be a string or a number
const toNumber = (value: string | number | null | undefined) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
};

function MetaItem({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ElementType;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-2.5">
            <Icon className="mt-0.5 size-4 shrink-0 text-[#00AEEF]" />
            <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {label}
                </p>
                <p className="break-words text-sm font-semibold text-slate-800">{value}</p>
            </div>
        </div>
    );
}

/** Warning / info banner that depends on the status of the assessments. */
function AssessmentAlert({
    inProgress,
    planned,
    completed,
    total,
}: {
    inProgress: number;
    planned: number;
    completed: number;
    total: number;
}) {
    if (inProgress > 0) {
        return (
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-500/30">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                {inProgress} assessment{inProgress > 1 ? "s are" : " is"} in progress
            </div>
        );
    }

    if (planned > 0) {
        return (
            <div className="flex items-start gap-2 rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 ring-1 ring-inset ring-sky-500/30">
                <Info className="mt-0.5 size-4 shrink-0" />
                {planned} upcoming assessment{planned > 1 ? "s" : ""} planned
            </div>
        );
    }

    if (total > 0 && completed === total) {
        return (
            <div className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-500/30">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                All assessments completed
            </div>
        );
    }

    return null;
}

interface RegisteredCourseCardProps {
    item: IRegisteredCourse;
    /** Where "View course details" goes. Defaults to /courses/{course.id} */
    detailsHref?: string;
}

export default function RegisteredCourseCard({
    item,
    detailsHref,
}: RegisteredCourseCardProps) {
    const { course, discipline, term } = item;
    const statusStyle =
        STATUS_STYLES[item.status] ?? "bg-slate-100 text-slate-600 ring-slate-500/25";

    const assessments = item.assessmentComponents ?? [];
    const countByStatus = (status: string) =>
        assessments.filter((assessment) => assessment.status === status).length;

    const inProgress = countByStatus("IN_PROGRESS");
    const planned = countByStatus("PLANNED");
    const completed = countByStatus("COMPLETED");

    const visibleAssessments = assessments.slice(0, MAX_VISIBLE_ASSESSMENTS);
    const hiddenCount = assessments.length - visibleAssessments.length;

    return (
        <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            {/* Header */}
            <header className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#075477] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
                            {course.courseCode}
                        </span>
                        <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${statusStyle}`}
                        >
                            {formatStatus(item.status)}
                        </span>
                    </div>

                    <h3 className="break-words text-lg font-extrabold leading-snug tracking-tight text-slate-900">
                        {course.title}
                    </h3>
                </div>

                <div className="flex shrink-0 flex-col items-center rounded-lg bg-amber-50 px-3 py-1.5 ring-1 ring-amber-500/30">
                    <span className="text-xl font-black leading-none text-amber-600">
                        {course.credit}
                    </span>
                    <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700">
                        {toNumber(course.credit) === 1 ? "Credit" : "Credits"}
                    </span>
                </div>
            </header>

            {/* Details */}
            <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
                <MetaItem
                    icon={GraduationCap}
                    label="Year / Term"
                    value={`${item.academicYear} · ${item.academicTerm}`}
                />
                <MetaItem
                    icon={CalendarRange}
                    label="Academic Session"
                    value={term.academicSession}
                />
                <div className="sm:col-span-2">
                    <MetaItem
                        icon={Building2}
                        label="Discipline"
                        value={`${discipline.name} (${discipline.code})`}
                    />
                </div>
            </div>

            {/* Assessments */}
            <section className="space-y-3 border-t border-slate-100 px-5 py-4">
                <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <ClipboardList className="size-3.5" />
                        Assessments
                    </p>

                    <span className="rounded-full bg-[#075477] px-2.5 py-0.5 text-xs font-bold text-white">
                        {assessments.length}
                    </span>
                </div>

                {assessments.length > 0 ? (
                    <>
                        <AssessmentAlert
                            inProgress={inProgress}
                            planned={planned}
                            completed={completed}
                            total={assessments.length}
                        />

                        <ul className="space-y-2">
                            {visibleAssessments.map((assessment) => {
                                const style =
                                    ASSESSMENT_STATUS_STYLES[assessment.status] ??
                                    DEFAULT_ASSESSMENT_STYLE;

                                // Marks are only shown once the assessment is completed
                                const isCompleted = assessment.status === "COMPLETED";

                                // The API returns only the logged-in student's own mark
                                const myMark = assessment.myMark;

                                return (
                                    <li
                                        key={assessment.id}
                                        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg bg-slate-50 px-3 py-2"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-slate-800">
                                                {assessment.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {assessment.maxMarks} marks ·{" "}
                                                {getSectionLabel(assessment.type, assessment.section)}
                                            </p>
                                        </div>

                                        <span
                                            className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${style.pill}`}
                                        >
                                            <span className={`mr-1 size-1.5 rounded-full ${style.dot}`} />
                                            {formatAssessmentStatus(assessment.status)}
                                        </span>

                                        {isCompleted && (
                                            <div className="flex basis-full items-start justify-between gap-3 border-t border-slate-200 pt-2">
                                                {myMark ? (
                                                    <>
                                                        <p className="min-w-0 break-words text-xs italic text-slate-500">
                                                            {myMark.remarks || "No remarks"}
                                                        </p>

                                                        <p className="shrink-0 text-sm font-extrabold text-emerald-700">
                                                            {myMark.marksObtained}
                                                            <span className="text-xs font-semibold text-slate-400">
                                                                {" "}
                                                                / {assessment.maxMarks}
                                                            </span>
                                                        </p>
                                                    </>
                                                ) : (
                                                    <p className="text-xs text-slate-500">
                                                        Marks not available
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>

                        {hiddenCount > 0 && (
                            <p className="text-xs font-medium text-slate-500">
                                +{hiddenCount} more assessment{hiddenCount > 1 ? "s" : ""}
                            </p>
                        )}
                    </>
                ) : (
                    <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-xs text-slate-500">
                        No assessments have been created yet
                    </p>
                )}
            </section>

            {/* Instructors + action */}
            <footer className="mt-auto space-y-4 border-t border-slate-100 px-5 py-4">
                <InstructorList
                    instructors={item.instructors}
                    instructorIds={item.instructorIds}
                />

                <Link
                    href={detailsHref ?? `/courses/${course.id}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#075477] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0088C2]"
                >
                    View course details
                    <ArrowRight className="size-4" />
                </Link>
            </footer>
        </article>
    );
}


