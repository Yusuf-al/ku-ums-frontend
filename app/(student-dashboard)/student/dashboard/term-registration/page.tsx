"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
    AlertCircle,
    BookOpenCheck,
    Building2,
    Check,
    CheckCircle2,
    ClipboardList,
    Clock,
    IdCard,
    Layers,
    ListChecks,
    Lock,
    Send,
} from "lucide-react";

import { useOfferedCourses } from "@/hooks/courses.hook";
import { useTermRegistration, useTerms } from "@/hooks/term.hook";
import { useStudentProfile } from "@/hooks/use-student";
import { formatDate } from "@/lib/formateDate";
import { getApiError } from "@/lib/profile.utils";
import { IRegistrationTerm, ITermRegistrationPayload } from "@/types/term.types";
import TermRegistrationFilters from "../../_components/term_registration/term-registration-filters";
import OfferedCourseList from "../../_components/term_registration/offered-course-list";
import TermFeeCard from "../../_components/term_registration/term-fee-card";
import { IOfferedCourse } from "@/types/offered-course.types";
import { Button } from "@/components/ui/button";

const initialFilters = {
    academicYear: "",
    academicRegTerm: "",
};


function asArray<T>(value: unknown): T[] {
    return Array.isArray(value) ? (value as T[]) : [];
}


const getOfferedCourseId = (item: IOfferedCourse): string => item.id ?? "";

const getStatus = (item: IOfferedCourse): string | undefined =>
    (item as { status?: string }).status;

const isOpenForRegistration = (item: IOfferedCourse): boolean => {
    const status = getStatus(item);
    return !status || status === "OPEN";
};

const courseLabel = (item: IOfferedCourse): string => {
    const course = item.course as { courseCode?: string; title?: string };
    return course?.courseCode || course?.title || "Untitled course";
};

/** The backend checks the same: status, then both dates inclusive in Dhaka time */
function getClosedReason(term?: IRegistrationTerm): string | null {
    if (!term) return "There is no academic term open for registration.";
    if (term.status !== "REGISTRATION_OPEN") {
        return `Registration for ${term.name} (${term.academicSession}) has ended.`;
    }

    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
    const start = term.registrationStart?.slice(0, 10);
    const end = term.registrationEnd?.slice(0, 10);

    if (!start || !end) return "The registration dates are not set yet.";
    if (today < start) return `Registration starts on ${formatDate(start)}.`;
    if (today > end) return `Registration ended on ${formatDate(end)}.`;
    return null;
}

/* ---------- Small presentational helpers ---------- */

function InfoChip({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ElementType;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="rounded-lg bg-white/15 p-2">
                <Icon size={18} />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white/70">
                    {label}
                </p>
                <p className="break-words text-sm font-bold leading-snug">{value}</p>
            </div>
        </div>
    );
}

function SectionCard({
    step,
    title,
    description,
    done,
    badge,
    children,
}: {
    step: number;
    title: string;
    description: string;
    done: boolean;
    badge?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/50 px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                    <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${done
                            ? "bg-emerald-500 text-white"
                            : "bg-primary text-white"
                            }`}
                    >
                        {done ? <Check className="size-5" /> : step}
                    </span>
                    <div>
                        <h2 className="text-base font-bold tracking-tight text-secondary-foreground">
                            {title}
                        </h2>
                        <p className="text-xs text-muted-foreground">{description}</p>
                    </div>
                </div>
                {badge}
            </header>
            <div className="p-5 sm:p-6">{children}</div>
        </section>
    );
}

function Stepper({
    steps,
}: {
    steps: { label: string; done: boolean; active: boolean }[];
}) {
    return (
        <ol className="flex items-center gap-2 overflow-x-auto rounded-xl border border-border bg-card px-4 py-3 shadow-sm sm:px-6">
            {steps.map((step, index) => (
                <li key={step.label} className="flex flex-1 items-center gap-2">
                    <span
                        className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-2 transition ${step.done
                            ? "bg-emerald-500 text-white ring-emerald-500/30"
                            : step.active
                                ? "bg-primary text-white ring-brand/30"
                                : "bg-muted text-muted-foreground/70 ring-transparent"
                            }`}
                    >
                        {step.done ? <Check className="size-4" /> : index + 1}
                    </span>
                    <span
                        className={`whitespace-nowrap text-xs font-bold sm:text-sm ${step.done || step.active ? "text-secondary-foreground" : "text-muted-foreground/70"
                            }`}
                    >
                        {step.label}
                    </span>
                    {index < steps.length - 1 && (
                        <span
                            className={`mx-1 hidden h-0.5 flex-1 rounded-full sm:block ${step.done ? "bg-emerald-400" : "bg-slate-200"
                                }`}
                        />
                    )}
                </li>
            ))}
        </ol>
    );
}

function StatusNotice({
    tone,
    icon: Icon,
    title,
    message,
    items,
}: {
    tone: "amber" | "slate";
    icon: React.ElementType;
    title: string;
    message: string;
    items: IOfferedCourse[];
}) {
    const styles =
        tone === "amber"
            ? "border-amber-200 bg-amber-50 text-amber-800"
            : "border-border bg-muted/50 text-foreground";

    return (
        <div className={`flex gap-3 rounded-xl border p-4 ${styles}`}>
            <Icon className="mt-0.5 size-5 shrink-0" />
            <div className="min-w-0 space-y-1.5">
                <p className="text-sm font-bold">{title}</p>
                <p className="text-xs leading-5 opacity-90">{message}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                    {items.map((item) => (
                        <span
                            key={getOfferedCourseId(item)}
                            className="rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-black/5"
                        >
                            {courseLabel(item)}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

function PageSkeleton() {
    return (
        <div className="animate-pulse space-y-6">
            <div className="h-44 rounded-xl bg-slate-200" />
            <div className="h-14 rounded-xl bg-muted" />
            <div className="h-56 rounded-xl bg-muted" />
            <div className="h-72 rounded-xl bg-muted" />
        </div>
    );
}

/* ---------- Page ---------- */

export default function TermRegistrationPage() {
    const [filters, setFilters] = useState(initialFilters);

    const [optionalCourseIds, setOptionalCourseIds] = useState<string[]>([]);

    const {
        data: studentResponse,
        isPending: isLoadingStudent,
    } = useStudentProfile();

    const studentData = studentResponse?.data;

    const studentId = studentData?.studentId;
    const studentName: string | undefined = studentData?.user?.name;
    const studentDiscipline = studentData?.discipline?.name;
    const studentDisciplineId: string | undefined =
        studentData?.disciplineId ?? studentData?.discipline?.id;

    // Academic terms
    const {
        data: termsResponse,
        isPending: isLoadingTerms,
    } = useTerms();

    // Registration is only possible for the current term, between its dates
    const currentTerm = asArray<IRegistrationTerm>(termsResponse?.data).find(
        (term) => term.isCurrent
    );
    const closedReason = isLoadingTerms
        ? null
        : getClosedReason(currentTerm);
    const selectedTerm = closedReason ? undefined : currentTerm;

    // Everything needed before registering.
    const detailsComplete =
        !!filters.academicYear && !!selectedTerm && !!filters.academicRegTerm;

    const queryReady =
        !!studentDisciplineId &&
        !!selectedTerm &&
        !!filters.academicYear &&
        !!filters.academicRegTerm;

    const courseQuery = queryReady
        ? {
            disciplineId: studentDisciplineId,
            termId: selectedTerm.id,
            academicTerm: filters.academicRegTerm,
            academicYear: filters.academicYear,
            limit: 100, // the API returns only 10 by default
        }
        : null;

    const {
        data: courseResponse,
        isPending,
        isPlaceholderData,
    } = useOfferedCourses(courseQuery, { enabled: !!courseQuery });

    // A disabled query stays "pending" forever, so only show the loader when
    // a request is actually expected. Placeholder data is the previous list.
    const isLoadingCourses = !!courseQuery && (isPending || isPlaceholderData);

    // Never show or submit courses of another year or term
    const offeredCourses =
        courseQuery && !isLoadingCourses
            ? asArray<IOfferedCourse>(courseResponse?.data)
            : [];


    // Only OPEN courses can be registered.
    const openCourses = offeredCourses.filter(isOpenForRegistration);

    const plannedCourses = offeredCourses.filter(
        (item) => getStatus(item) === "PLANNED"
    );
    const inProgressCourses = offeredCourses.filter(
        (item) => getStatus(item) === "IN_PROGRESS"
    );
    const endedCourses = offeredCourses.filter((item) =>
        ["COMPLETED", "CANCELLED"].includes(getStatus(item) ?? "")
    );

    const notices = [
        {
            key: "planned",
            tone: "amber" as const,
            icon: Clock,
            title: "These courses are not open yet",
            message:
                "Your discipline office still has to open them. You can register as soon as their status is Open.",
            items: plannedCourses,
        },
        {
            key: "in-progress",
            tone: "slate" as const,
            icon: Lock,
            title: "Registration has closed",
            message:
                "These courses are already in progress, so their registration window has closed.",
            items: inProgressCourses,
        },
        {
            key: "ended",
            tone: "slate" as const,
            icon: Lock,
            title: "Not available for registration",
            message: "These courses are completed or cancelled.",
            items: endedCourses,
        },
    ].filter((notice) => notice.items.length > 0);

    // Registration mutation
    const {
        mutateAsync: termRegistration,
        isPending: isRegistering,
    } = useTermRegistration();

    // Update filters
    const handleFilterChange = (
        key: keyof typeof initialFilters,
        value: string
    ) => {
        setFilters((previous) => ({
            ...previous,
            [key]: value,
        }));

        // The offered list changes with year / term, so start the optional
        // picks over.
        setOptionalCourseIds([]);
    };

    // Selected courses = compulsory (always) + optional ones still open.
    const compulsoryCourseIds = openCourses
        .filter((item) => item.isCompulsory)
        .map(getOfferedCourseId)
        .filter(Boolean);

    const optionalSelectedIds = optionalCourseIds.filter((id) =>
        openCourses.some(
            (item) => getOfferedCourseId(item) === id && !item.isCompulsory
        )
    );

    const selectedCourseIds = [...compulsoryCourseIds, ...optionalSelectedIds];

    // Toggle optional courses
    const handleCourseToggle = (courseId: string) => {
        const course = openCourses.find(
            (item) => getOfferedCourseId(item) === courseId
        );

        // Compulsory courses cannot be unchecked, and closed ones can't be picked.
        if (!course || course.isCompulsory) return;

        setOptionalCourseIds((previous) =>
            previous.includes(courseId)
                ? previous.filter((id) => id !== courseId)
                : [...previous, courseId]
        );
    };

    // Select / clear every optional course at once.
    const handleSelectAllOptional = () => {
        setOptionalCourseIds(
            openCourses
                .filter((item) => !item.isCompulsory)
                .map(getOfferedCourseId)
                .filter(Boolean)
        );
    };

    const handleClearOptional = () => setOptionalCourseIds([]);

    // Submit registration
    const handleRegistration = async () => {
        if (!studentId) {
            toast.error("Student information could not be loaded.");
            return;
        }

        if (!selectedTerm) {
            toast.error("Registration is closed.");
            return;
        }

        if (!filters.academicYear || !filters.academicRegTerm) {
            toast.error("Please complete all registration filters.");
            return;
        }

        if (!selectedCourseIds.length) {
            toast.error("Please select at least one course.");
            return;
        }

        const payload: ITermRegistrationPayload = {
            studentId,
            academicTermId: selectedTerm.id,
            academicSession: selectedTerm.academicSession,
            academicYear: filters.academicYear,
            academicRegTerm: filters.academicRegTerm,
            // Each entry is an OFFERED course id (open courses only).
            courses: selectedCourseIds.map((id) => ({ id })),
        };

        try {
            await termRegistration(payload);

            toast.success("Term registration submitted successfully.");

            // Start fresh for the next registration.
            setFilters(initialFilters);
            setOptionalCourseIds([]);
        } catch (error) {
            toast.error(
                getApiError(error, "Failed to submit term registration.")
            );
        }
    };

    /* ----- Derived UI state ----- */

    const coursesSelected = selectedCourseIds.length > 0;

    const totalCredits = openCourses
        .filter((item) => selectedCourseIds.includes(getOfferedCourseId(item)))
        .reduce(
            (sum, item) =>
                sum + (Number((item.course as { credit?: number | string }).credit) || 0),
            0
        );

    const missing: string[] = [];
    if (!filters.academicYear) missing.push("academic year");
    if (!selectedTerm) missing.push("academic session");
    if (!filters.academicRegTerm) missing.push("registration term");
    if (!coursesSelected) missing.push("at least one course");

    const submitDisabled =
        isRegistering ||
        isLoadingStudent ||
        !studentId ||
        !selectedTerm ||
        !filters.academicYear ||
        !filters.academicRegTerm ||
        selectedCourseIds.length === 0;

    // Show the course list while loading, when there are open courses, or when
    // there is nothing to explain. Otherwise only the status notices show.
    const showCourseList =
        isLoadingCourses || openCourses.length > 0 || notices.length === 0;

    if (isLoadingStudent) {
        return <PageSkeleton />;
    }

    return (
        <div className="space-y-6">
            {/* ---------- Hero ---------- */}
            <section className="relative overflow-hidden rounded-xl bg-hero p-6 text-white shadow-sm sm:p-8">
                <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.08]" />
                <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full border-[28px] border-white/[0.06]" />

                <div className="relative space-y-6">
                    <div className="flex items-start gap-4">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                            <ClipboardList className="size-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                Term Registration
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm leading-6 text-white/85">
                                Select your academic details and register for the offered
                                courses.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {studentName && (
                            <InfoChip icon={BookOpenCheck} label="Student" value={studentName} />
                        )}
                        <InfoChip icon={IdCard} label="Student ID" value={studentId ?? "Not available"} />
                        <InfoChip
                            icon={Building2}
                            label="Discipline"
                            value={studentDiscipline ?? "Not available"}
                        />
                    </div>
                </div>
            </section>

            <TermFeeCard />

            {closedReason && (
                <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-800">
                    <Lock className="mt-0.5 size-5 shrink-0" />
                    <div>
                        <p className="text-sm font-bold">Registration is closed</p>
                        <p className="mt-1 text-sm">{closedReason}</p>
                    </div>
                </div>
            )}

            {/* ---------- Progress ---------- */}
            <Stepper
                steps={[
                    { label: "Academic details", done: detailsComplete, active: !detailsComplete },
                    {
                        label: "Select courses",
                        done: detailsComplete && coursesSelected,
                        active: detailsComplete && !coursesSelected,
                    },
                    {
                        label: "Submit",
                        done: false,
                        active: detailsComplete && coursesSelected,
                    },
                ]}
            />

            {/* ---------- Step 1: filters ---------- */}
            <SectionCard
                step={1}
                title="Academic Details"
                description="Choose your year, academic session and registration term."
                done={detailsComplete}
            >
                <TermRegistrationFilters
                    academicYear={filters.academicYear}
                    academicRegTerm={filters.academicRegTerm}
                    discipline={studentDiscipline ?? "Not available"}
                    term={selectedTerm}
                    isLoadingTerm={isLoadingTerms}
                    onChange={handleFilterChange}
                />
            </SectionCard>

            {/* ---------- Step 2: courses ---------- */}
            <SectionCard
                step={2}
                title="Offered Courses"
                description="Only open courses can be registered. Compulsory courses are selected automatically."
                done={detailsComplete && coursesSelected}
                badge={
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary ring-1 ring-brand/30">
                        <ListChecks className="size-3.5" />
                        {selectedCourseIds.length} / {openCourses.length} selected
                    </span>
                }
            >
                {queryReady ? (
                    <div className="space-y-4">
                        {showCourseList && (
                            <OfferedCourseList
                                courses={openCourses}
                                selectedCourseIds={selectedCourseIds}
                                onToggle={handleCourseToggle}
                                onSelectAllOptional={handleSelectAllOptional}
                                onClearOptional={handleClearOptional}
                                isLoading={isLoadingCourses}
                            />
                        )}

                        {!isLoadingCourses &&
                            notices.map((notice) => (
                                <StatusNotice
                                    key={notice.key}
                                    tone={notice.tone}
                                    icon={notice.icon}
                                    title={notice.title}
                                    message={notice.message}
                                    items={notice.items}
                                />
                            ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/50 px-6 py-12 text-center">
                        <ListChecks className="mb-3 size-8 text-muted-foreground/70" />
                        <p className="text-sm font-semibold text-foreground">
                            Complete the academic details first
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Select your academic year and registration term to see the
                            offered courses.
                        </p>
                    </div>
                )}
            </SectionCard>

            {/* ---------- Step 3: sticky submit bar ---------- */}
            <div className="sticky bottom-4 z-20">
                <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm shadow-slate-900/10 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary">
                                <ListChecks className="size-5" />
                            </div>
                            <div>
                                <p className="text-[11px] font-bold text-muted-foreground">
                                    Selected courses
                                </p>
                                <p className="text-2xl font-bold leading-none text-secondary-foreground">
                                    {selectedCourseIds.length}
                                </p>
                            </div>
                        </div>

                        {totalCredits > 0 && (
                            <div className="flex items-center gap-3">
                                <div className="flex size-11 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                                    <Layers className="size-5" />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-muted-foreground">
                                        Total credits
                                    </p>
                                    <p className="text-2xl font-bold leading-none text-amber-600">
                                        {totalCredits}
                                    </p>
                                </div>
                            </div>
                        )}

                        <p
                            className={`flex items-center gap-1.5 text-xs font-semibold ${missing.length === 0 ? "text-emerald-600" : "text-amber-600"
                                }`}
                        >
                            {missing.length === 0 ? (
                                <>
                                    <CheckCircle2 className="size-4" /> Ready to submit
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="size-4" /> Still needed: {missing.join(", ")}
                                </>
                            )}
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={handleRegistration}
                        isDisabled={submitDisabled}
                    >
                        <Send />
                        {isRegistering ? "Submitting..." : "Submit registration"}
                    </Button>
                </div>
            </div>
        </div>
    );
}