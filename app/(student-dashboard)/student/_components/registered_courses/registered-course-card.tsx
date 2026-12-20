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
                                                {assessment.weightPercentage}% weight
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


// import Link from "next/link";
// import {
//     AlertTriangle,
//     ArrowRight,
//     Building2,
//     CalendarRange,
//     CheckCircle2,
//     ClipboardList,
//     FileText,
//     GraduationCap,
//     Info,
// } from "lucide-react";

// import InstructorList from "./instructor-list";
// import { IRegisteredCourse } from "@/types/course.types";

// const STATUS_STYLES: Record<string, string> = {
//     PLANNED: "bg-sky-50 text-sky-700 ring-sky-600/25",
//     ONGOING: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
//     COMPLETED: "bg-slate-100 text-slate-600 ring-slate-500/25",
//     CANCELLED: "bg-red-50 text-red-700 ring-red-600/25",
// };

// const ASSESSMENT_STATUS_STYLES: Record<
//     string,
//     { pill: string; dot: string }
// > = {
//     PLANNED: {
//         pill: "bg-sky-50 text-sky-700 ring-sky-600/25",
//         dot: "bg-sky-500",
//     },
//     IN_PROGRESS: {
//         pill: "bg-amber-50 text-amber-700 ring-amber-500/25",
//         dot: "bg-amber-500",
//     },
//     COMPLETED: {
//         pill: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
//         dot: "bg-emerald-500",
//     },
//     CANCELLED: {
//         pill: "bg-red-50 text-red-700 ring-red-600/25",
//         dot: "bg-red-500",
//     },
// };

// const ASSESSMENT_TYPE_STYLES: Record<string, string> = {
//     QUIZ: "bg-purple-50 text-purple-700",
//     ASSIGNMENT: "bg-orange-50 text-orange-700",
//     PRESENTATION: "bg-cyan-50 text-cyan-700",
//     CONTINUOUS_ASSESSMENT: "bg-indigo-50 text-indigo-700",
// };

// const DEFAULT_ASSESSMENT_STYLE = {
//     pill: "bg-slate-100 text-slate-600 ring-slate-500/25",
//     dot: "bg-slate-400",
// };

// const formatStatus = (status: string) =>
//     status.charAt(0) + status.slice(1).toLowerCase();

// const formatAssessmentStatus = (status: string) =>
//     status
//         .toLowerCase()
//         .split("_")
//         .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//         .join(" ");

// const formatAssessmentType = (type: string) =>
//     type
//         .toLowerCase()
//         .split("_")
//         .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//         .join(" ");

// const toNumber = (value: string | number | null | undefined) => {
//     const parsed = Number(value);
//     return Number.isFinite(parsed) ? parsed : 0;
// };

// function MetaItem({
//     icon: Icon,
//     label,
//     value,
// }: {
//     icon: React.ElementType;
//     label: string;
//     value: string;
// }) {
//     return (
//         <div className="flex min-w-0 items-start gap-2.5">
//             <Icon className="mt-0.5 size-4 shrink-0 text-[#00AEEF]" />

//             <div className="min-w-0">
//                 <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
//                     {label}
//                 </p>

//                 <p className="break-words text-sm font-semibold text-slate-800">
//                     {value}
//                 </p>
//             </div>
//         </div>
//     );
// }

// /* Assessment status summary */
// function AssessmentAlert({
//     inProgress,
//     planned,
//     completed,
//     total,
// }: {
//     inProgress: number;
//     planned: number;
//     completed: number;
//     total: number;
// }) {
//     if (inProgress > 0) {
//         return (
//             <div className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-500/30">
//                 <AlertTriangle className="mt-0.5 size-4 shrink-0" />
//                 {inProgress} assessment{inProgress > 1 ? "s are" : " is"} in progress
//             </div>
//         );
//     }

//     if (planned > 0) {
//         return (
//             <div className="flex items-start gap-2 rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 ring-1 ring-inset ring-sky-500/30">
//                 <Info className="mt-0.5 size-4 shrink-0" />
//                 {planned} upcoming assessment{planned > 1 ? "s" : ""} planned
//             </div>
//         );
//     }

//     if (total > 0 && completed === total) {
//         return (
//             <div className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-500/30">
//                 <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
//                 All assessments completed
//             </div>
//         );
//     }

//     return null;
// }

// /* Individual assessment item */
// function AssessmentItem({
//     assessment,
// }: {
//     assessment: IRegisteredCourse["assessmentComponents"][number];
// }) {
//     const style =
//         ASSESSMENT_STATUS_STYLES[assessment.status] ??
//         DEFAULT_ASSESSMENT_STYLE;

//     const isCompleted = assessment.status === "COMPLETED";
//     const myMark = assessment.myMark;

//     const typeStyle =
//         ASSESSMENT_TYPE_STYLES[assessment.type] ??
//         "bg-slate-100 text-slate-700";

//     return (
//         <li className="overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-[#00AEEF]/40">
//             {/* Assessment heading */}
//             <div className="space-y-3 p-3 sm:p-4">
//                 <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//                     <div className="flex min-w-0 items-start gap-2.5">
//                         <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#00AEEF]/10 text-[#00AEEF]">
//                             <FileText className="size-4" />
//                         </div>

//                         <div className="min-w-0">
//                             <h4 className="break-words text-sm font-bold leading-5 text-slate-800">
//                                 {assessment.name}
//                             </h4>

//                             <p className="mt-1 text-xs text-slate-500">
//                                 {assessment.maxMarks} marks
//                                 <span className="mx-1.5">·</span>
//                                 {assessment.weightPercentage}% weight
//                             </p>
//                         </div>
//                     </div>

//                     <div className="flex flex-wrap items-center gap-2 sm:justify-end">
//                         <span
//                             className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${typeStyle}`}
//                         >
//                             {formatAssessmentType(assessment.type)}
//                         </span>

//                         <span
//                             className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${style.pill}`}
//                         >
//                             <span className={`mr-1.5 size-1.5 rounded-full ${style.dot}`} />
//                             {formatAssessmentStatus(assessment.status)}
//                         </span>
//                     </div>
//                 </div>

//                 {/* Assessment requirement */}
//                 {/* <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
//                     <div className="flex items-center gap-2 text-xs text-slate-500">
//                         <GraduationCap className="size-4 text-[#F58220]" />
//                         Assessment requirement
//                     </div>

//                     <span
//                         className={`text-xs font-semibold ${assessment.isRequired
//                                 ? "text-[#007FAE]"
//                                 : "text-slate-500"
//                             }`}
//                     >
//                         {assessment.isRequired ? "Required" : "Optional"}
//                     </span>
//                 </div> */}

//                 {/* Completed assessment result */}
//                 {isCompleted && (
//                     <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
//                         <div className="min-w-0">
//                             <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
//                                 Instructor Remarks
//                             </p>

//                             <p className="mt-1 break-words text-xs italic text-slate-600">
//                                 {myMark?.remarks || "No remarks available"}
//                             </p>
//                         </div>

//                         <div className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-emerald-50 px-3 py-2 sm:self-center">
//                             <CheckCircle2 className="size-4 text-emerald-600" />

//                             {myMark ? (
//                                 <p className="text-sm font-extrabold text-emerald-700">
//                                     {myMark.marksObtained}
//                                     <span className="text-xs font-semibold text-slate-500">
//                                         {" "}/ {assessment.maxMarks}
//                                     </span>
//                                 </p>
//                             ) : (
//                                 <span className="text-xs font-semibold text-slate-500">
//                                     Marks unavailable
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </li>
//     );
// }

// interface RegisteredCourseCardProps {
//     item: IRegisteredCourse;
//     detailsHref?: string;
// }

// export default function RegisteredCourseCard({
//     item,
//     detailsHref,
// }: RegisteredCourseCardProps) {
//     const { course, discipline, term } = item;

//     const statusStyle =
//         STATUS_STYLES[item.status] ??
//         "bg-slate-100 text-slate-600 ring-slate-500/25";

//     const assessments = item.assessmentComponents ?? [];

//     const countByStatus = (status: string) =>
//         assessments.filter((assessment) => assessment.status === status).length;

//     const inProgress = countByStatus("IN_PROGRESS");
//     const planned = countByStatus("PLANNED");
//     const completed = countByStatus("COMPLETED");

//     return (
//         <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00AEEF]/30 hover:shadow-lg">
//             {/* Course header */}
//             <header className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
//                 <div className="min-w-0 space-y-2">
//                     <div className="flex flex-wrap items-center gap-2">
//                         <span className="rounded-md bg-[#075477] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
//                             {course.courseCode}
//                         </span>

//                         <span
//                             className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${statusStyle}`}
//                         >
//                             {formatStatus(item.status)}
//                         </span>
//                     </div>

//                     <h3 className="break-words text-lg font-extrabold leading-snug tracking-tight text-slate-900">
//                         {course.title}
//                     </h3>
//                 </div>

//                 <div className="flex shrink-0 flex-col items-center rounded-lg bg-amber-50 px-3 py-1.5 ring-1 ring-amber-500/30">
//                     <span className="text-xl font-black leading-none text-amber-600">
//                         {course.credit}
//                     </span>

//                     <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700">
//                         {toNumber(course.credit) === 1 ? "Credit" : "Credits"}
//                     </span>
//                 </div>
//             </header>

//             {/* Course details */}
//             <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
//                 <MetaItem
//                     icon={GraduationCap}
//                     label="Year / Term"
//                     value={`${item.academicYear} · ${item.academicTerm}`}
//                 />

//                 <MetaItem
//                     icon={CalendarRange}
//                     label="Academic Session"
//                     value={term.academicSession}
//                 />

//                 <div className="sm:col-span-2">
//                     <MetaItem
//                         icon={Building2}
//                         label="Discipline"
//                         value={`${discipline.name} (${discipline.code})`}
//                     />
//                 </div>
//             </div>

//             {/* All assessments */}
//             <section className="space-y-4 border-t border-slate-100 px-5 py-4">
//                 <div className="flex items-center justify-between gap-3">
//                     <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
//                         <ClipboardList className="size-4 text-[#00AEEF]" />
//                         Course Assessments
//                     </p>

//                     <span className="rounded-full bg-[#075477] px-2.5 py-1 text-xs font-bold text-white">
//                         {assessments.length}
//                     </span>
//                 </div>

//                 {assessments.length > 0 ? (
//                     <>
//                         <AssessmentAlert
//                             inProgress={inProgress}
//                             planned={planned}
//                             completed={completed}
//                             total={assessments.length}
//                         />

//                         <ul className="space-y-3">
//                             {assessments.map((assessment) => (
//                                 <AssessmentItem
//                                     key={assessment.id}
//                                     assessment={assessment}
//                                 />
//                             ))}
//                         </ul>
//                     </>
//                 ) : (
//                     <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center">
//                         <ClipboardList className="size-8 text-slate-300" />

//                         <p className="mt-2 text-sm font-semibold text-slate-600">
//                             No assessments yet
//                         </p>

//                         <p className="mt-1 text-xs text-slate-500">
//                             Assessments for this course will appear here.
//                         </p>
//                     </div>
//                 )}
//             </section>

//             {/* Instructors and course action */}
//             <footer className="mt-auto space-y-4 border-t border-slate-100 px-5 py-4">
//                 <InstructorList
//                     instructors={item.instructors}
//                     instructorIds={item.instructorIds}
//                 />

//                 <Link
//                     href={detailsHref ?? `/courses/${course.id}`}
//                     className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#075477] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0088C2]"
//                 >
//                     View course details
//                     <ArrowRight className="size-4" />
//                 </Link>
//             </footer>
//         </article>
//     );
// }
