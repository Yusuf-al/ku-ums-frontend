"use client";

import { useState } from "react";
import {
    BookOpen,
    CalendarDays,
    CheckCircle2,
    GraduationCap,
    Hash,
    X,
    XCircle,
} from "lucide-react";

import type { ICourse, ICourseTerm } from "@/types/course.types";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import {
    Dialog as AriaDialog,
    Modal,
    ModalOverlay,
} from "react-aria-components";
import {
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useDisciplines } from "@/hooks/discipline.hooks";

interface IDisciplineOption {
    id: string;
    name: string;
    code?: string;
}

interface CourseCardProps {
    course: ICourse;
    terms: ICourseTerm[];
    isLoadingTerms: boolean;
    onStatusUpdate: (
        courseId: string,
        status: ICourse["status"],
    ) => Promise<void>;
    onOfferCourse: (
        courseId: string,
        disciplineId: string,
        termId: string,
        academicTerm: string,
        academicYear: string,
    ) => Promise<void>;
    isUpdating: boolean;
    isOffering: boolean;
}

// Lets long discipline / term names wrap instead of being cut off.
const SELECT_TRIGGER_CLASS =
    "h-auto min-h-10 w-full py-2 pr-16 text-left [&>span]:line-clamp-none [&>span]:whitespace-normal [&>span]:break-words";

// Values are sent to the backend as-is. Change `id` here if your API expects
// enum-style values (e.g. "FIRST_TERM") instead of these display strings.
const ACADEMIC_TERM_OPTIONS = [
    { id: "1st Term", label: "1st Term" },
    { id: "2nd Term", label: "2nd Term" },
    { id: "Short Term", label: "Short Term" },
] as const;

const ACADEMIC_YEAR_OPTIONS = [
    { id: "1st Year", label: "1st Year" },
    { id: "2nd Year", label: "2nd Year" },
    { id: "3rd Year", label: "3rd Year" },
    { id: "4th Year", label: "4th Year" },
] as const;

const DEFAULT_ACADEMIC_TERM = ACADEMIC_TERM_OPTIONS[0].id;
const DEFAULT_ACADEMIC_YEAR = ACADEMIC_YEAR_OPTIONS[0].id;

/* ---------- Small presentational helpers ---------- */

function StatusPill({ active }: { active: boolean }) {
    const Icon = active ? CheckCircle2 : XCircle;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ring-1 ring-inset ${active
                ? "bg-emerald-50 text-emerald-700 ring-emerald-600/25 dark:bg-emerald-500/10 dark:text-emerald-400"
                : "bg-slate-100 text-slate-600 ring-slate-500/25 dark:bg-slate-500/10 dark:text-slate-300"
                }`}
        >
            <Icon className="size-3.5" />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function CodeChip({ code }: { code: string }) {
    return (
        <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-sm">
            <Hash className="size-3 opacity-80" />
            {code}
        </span>
    );
}

function CreditBadge({ credit }: { credit: number | string }) {
    return (
        <span className="inline-flex items-center overflow-hidden rounded-md text-xs font-bold shadow-sm ring-1 ring-amber-500/40">
            <span className="bg-amber-500 px-2.5 py-1 text-base font-black leading-none text-white">
                {credit}
            </span>
            <span className="bg-amber-50 px-2.5 py-1 uppercase tracking-wider text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                {Number(credit) === 1 ? "Credit" : "Credits"}
            </span>
        </span>
    );
}

function SectionLabel({
    children,
    required,
}: {
    children: React.ReactNode;
    required?: boolean;
}) {
    return (
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70">
            {children}
            {required && <span className="ml-1 text-destructive">*</span>}
        </p>
    );
}

/** Small "x" shown inside a select to clear its current selection. */
function ClearButton({
    label,
    visible,
    disabled,
    onClear,
}: {
    label: string;
    visible: boolean;
    disabled?: boolean;
    onClear: () => void;
}) {
    if (!visible) return null;
    return (
        <button
            type="button"
            aria-label={`Clear ${label}`}
            title={`Clear ${label}`}
            disabled={disabled}
            onClick={onClear}
            className="absolute right-9 top-1/2 z-10 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        >
            <X className="size-3.5" />
        </button>
    );
}

/* ---------- Component ---------- */

export default function CourseCard({
    course,
    terms,
    isLoadingTerms,
    onStatusUpdate,
    onOfferCourse,
    isUpdating,
    isOffering,
}: CourseCardProps) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedTermId, setSelectedTermId] = useState("");
    const [selectedDisciplineId, setSelectedDisciplineId] = useState("");
    const [academicTerm, setAcademicTerm] = useState<string>(DEFAULT_ACADEMIC_TERM);
    const [academicYear, setAcademicYear] = useState<string>(DEFAULT_ACADEMIC_YEAR);

    // React Query de-duplicates this request across all cards.
    const { data: disciplinesResponse, isLoading: isLoadingDisciplines } =
        useDisciplines();
    const disciplines: IDisciplineOption[] = disciplinesResponse?.data ?? [];

    const isActive = course.status === "ACTIVE";
    const noTerms = !isLoadingTerms && terms.length === 0;
    const noDisciplines = !isLoadingDisciplines && disciplines.length === 0;

    const handleStatusUpdate = async () => {
        const nextStatus: ICourse["status"] = isActive ? "INACTIVE" : "ACTIVE";

        try {
            await onStatusUpdate(course.id, nextStatus);
        } catch {
            // The page-level handler displays the API error.
        }
    };

    const resetForm = () => {
        setSelectedTermId("");
        setSelectedDisciplineId("");
        setAcademicTerm(DEFAULT_ACADEMIC_TERM);
        setAcademicYear(DEFAULT_ACADEMIC_YEAR);
    };

    const handleDialogChange = (open: boolean) => {
        // Don't let the dialog close while the request is in flight.
        if (!open && isOffering) return;

        setDialogOpen(open);
        if (!open) resetForm();
    };

    const handleOfferCourse = async () => {
        if (!selectedTermId || !selectedDisciplineId || !academicTerm || !academicYear) return; // button is disabled in this case

        try {
            await onOfferCourse(
                course.id,
                selectedDisciplineId,
                selectedTermId,
                academicTerm,
                academicYear,
            );
            console.log(academicTerm, academicYear)
            setDialogOpen(false);
            resetForm();
        } catch {
            // The page-level handler displays the API error.
            // Dialog stays open so the user can retry.
        }
    };

    return (
        <>
            <Card
                className={`relative flex flex-col gap-4 overflow-hidden border-l-4 p-5 pl-6 transition-all hover:-translate-y-0.5 hover:shadow-lg lg:flex-row lg:items-center lg:gap-6 ${isActive ? "border-l-emerald-500" : "border-l-slate-300"
                    }`}
            >
                {/* Icon + title */}
                <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                        <BookOpen className="size-6" />
                    </div>

                    <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <CodeChip code={course.courseCode} />
                            <CreditBadge credit={course.credit} />
                        </div>
                        <CardTitle className="text-xl font-extrabold leading-tight tracking-tight text-foreground">
                            {course.title}
                        </CardTitle>
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                            {course.description || "No description available."}
                        </p>
                    </div>
                </div>

                {/* Discipline */}
                <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-3 text-sm lg:w-72 lg:shrink-0">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-primary shadow-sm ring-1 ring-border">
                        <GraduationCap className="size-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Discipline
                        </p>
                        <p className="break-words text-base font-bold leading-snug text-foreground">
                            {course.discipline.name}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                            Code: {course.discipline.code}
                        </p>
                    </div>
                </div>

                {/* Status */}
                <div className="flex flex-wrap gap-2 lg:w-36 lg:shrink-0 lg:flex-col lg:items-start">
                    <StatusPill active={isActive} />
                    <Badge
                        variant={course.isOffered ? "default" : "outline"}
                        className="font-semibold"
                    >
                        {course.isOffered ? "Offered" : "Not Offered"}
                    </Badge>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 sm:w-full lg:w-44 lg:shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10 w-full justify-center whitespace-nowrap font-semibold"
                        isDisabled={isUpdating}
                        onClick={handleStatusUpdate}
                    >
                        {isUpdating
                            ? "Updating..."
                            : isActive
                                ? "Deactivate"
                                : "Activate"}
                    </Button>

                    <Button
                        type="button"
                        className="h-10 w-full justify-center gap-2 whitespace-nowrap font-semibold"
                        isDisabled={!isActive || isOffering}
                        onClick={() => setDialogOpen(true)}
                    >
                        <CalendarDays className="size-4 shrink-0" />
                        Offer Course
                    </Button>
                </div>
            </Card>

            {/* ---------- Offer course modal ---------- */}
            <ModalOverlay
                isOpen={dialogOpen}
                onOpenChange={handleDialogChange}
                isDismissable={!isOffering}
                isKeyboardDismissDisabled={isOffering}
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm data-[entering]:animate-in data-[entering]:fade-in data-[exiting]:animate-out data-[exiting]:fade-out"
            >
                <Modal className="w-full outline-none data-[entering]:animate-in data-[entering]:zoom-in-95 data-[exiting]:animate-out data-[exiting]:zoom-out-95 sm:max-w-4xl">
                    <AriaDialog className="flex max-h-[90vh] flex-col overflow-hidden rounded-2xl border border-border/60 bg-background shadow-2xl outline-none">
                        {/* Header */}
                        <div className="relative border-b bg-gradient-to-r from-primary/10 via-primary/5 to-transparent px-6 py-5">
                            <DialogHeader className="space-y-1">
                                <div className="flex items-start gap-4">
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                                        <CalendarDays className="size-5" />
                                    </div>
                                    <div className="min-w-0 flex-1 text-left">
                                        <DialogTitle className="text-xl font-extrabold tracking-tight">
                                            Offer Course
                                        </DialogTitle>
                                        <DialogDescription className="mt-1">
                                            Choose the discipline, term session, academic year and
                                            academic term to offer this course in.
                                        </DialogDescription>
                                    </div>
                                </div>
                            </DialogHeader>

                            <Button
                                type="button"
                                variant="ghost"
                                aria-label="Close"
                                className="absolute right-3 top-3 size-8 p-0"
                                isDisabled={isOffering}
                                onClick={() => handleDialogChange(false)}
                            >
                                <X className="size-4" />
                            </Button>
                        </div>

                        {/* Body */}
                        <div className="space-y-6 overflow-y-auto px-6 py-6">
                            {/* Course summary */}
                            <section
                                aria-label="Course summary"
                                className="overflow-hidden rounded-xl border bg-card shadow-sm"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3 border-b bg-muted/40 px-5 py-4">
                                    <div className="min-w-0 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <CodeChip code={course.courseCode} />
                                            <CreditBadge credit={course.credit} />
                                        </div>
                                        <h3 className="text-xl font-extrabold leading-tight tracking-tight text-foreground">
                                            {course.title}
                                        </h3>
                                    </div>
                                    <StatusPill active={isActive} />
                                </div>

                                <div className="space-y-4 px-5 py-4">
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        {course.description || "No description available."}
                                    </p>

                                    <dl className="grid gap-3 sm:grid-cols-2">
                                        <div className="flex items-center gap-4 rounded-lg bg-amber-50 p-3 ring-1 ring-amber-500/30 dark:bg-amber-500/10">
                                            <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-amber-500 text-white shadow-md">
                                                <span className="text-3xl font-black leading-none">
                                                    {course.credit}
                                                </span>
                                            </div>
                                            <div>
                                                <dt className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                                                    Credit Hours
                                                </dt>
                                                <dd className="text-lg font-extrabold">
                                                    {course.credit} {Number(course.credit) === 1 ? "Credit" : "Credits"}
                                                </dd>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                                            <GraduationCap className="size-5 shrink-0 text-primary" />
                                            <div className="min-w-0">
                                                <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    Course Discipline
                                                </dt>
                                                <dd className="break-words text-base font-bold leading-snug">
                                                    {course.discipline.name}
                                                    {course.discipline.code && (
                                                        <span className="ml-1.5 text-sm font-semibold text-muted-foreground">
                                                            ({course.discipline.code})
                                                        </span>
                                                    )}
                                                </dd>
                                            </div>
                                        </div>
                                    </dl>
                                </div>
                            </section>

                            {/* Offer details */}
                            <section aria-label="Offer details" className="space-y-3">
                                <h4 className="text-sm font-extrabold tracking-tight">
                                    Offer details
                                </h4>

                                <div className="grid gap-5 md:grid-cols-2">
                                    {/* Discipline */}
                                    <div className="space-y-2">
                                        <SectionLabel required>Offer to Discipline</SectionLabel>

                                        <div className="relative">
                                            <Select
                                                aria-label="Discipline"
                                                value={selectedDisciplineId || null}
                                                onChange={(key) =>
                                                    setSelectedDisciplineId(key ? String(key) : "")
                                                }
                                                isDisabled={
                                                    isLoadingDisciplines || isOffering || noDisciplines
                                                }
                                                placeholder={
                                                    isLoadingDisciplines
                                                        ? "Loading disciplines..."
                                                        : noDisciplines
                                                            ? "No disciplines available"
                                                            : "Select a discipline"
                                                }
                                            >
                                                <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                                                    <SelectValue />
                                                </SelectTrigger>

                                                <SelectContent className="w-fit">
                                                    {disciplines.map((discipline) => (
                                                        <SelectItem
                                                            key={discipline.id}
                                                            id={discipline.id}
                                                            textValue={discipline.name}
                                                        >
                                                            {discipline.name}
                                                            {discipline.code ? ` (${discipline.code})` : ""}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <ClearButton
                                                label="discipline"
                                                visible={!!selectedDisciplineId}
                                                disabled={isOffering}
                                                onClear={() => setSelectedDisciplineId("")}
                                            />
                                        </div>

                                        {noDisciplines && (
                                            <p className="text-sm text-destructive">
                                                No disciplines are available.
                                            </p>
                                        )}
                                    </div>

                                    {/* Term session (termId) */}
                                    <div className="space-y-2">
                                        <SectionLabel required>Term Session</SectionLabel>

                                        <div className="relative">
                                            <Select
                                                aria-label="Term session"
                                                value={selectedTermId || null}
                                                onChange={(key) =>
                                                    setSelectedTermId(key ? String(key) : "")
                                                }
                                                isDisabled={isLoadingTerms || isOffering || noTerms}
                                                placeholder={
                                                    isLoadingTerms
                                                        ? "Loading terms..."
                                                        : noTerms
                                                            ? "No terms available"
                                                            : "Select a term session"
                                                }
                                            >
                                                <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                                                    <SelectValue />
                                                </SelectTrigger>

                                                <SelectContent>
                                                    {terms.map((term) => (
                                                        <SelectItem
                                                            key={term.id}
                                                            id={term.id}
                                                            textValue={`${term.name} — ${term.academicSession}`}
                                                        >
                                                            {term.name} — {term.academicSession}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <ClearButton
                                                label="term session"
                                                visible={!!selectedTermId}
                                                disabled={isOffering}
                                                onClear={() => setSelectedTermId("")}
                                            />
                                        </div>

                                        {noTerms && (
                                            <p className="text-sm text-destructive">
                                                No academic terms are available. Create a term first.
                                            </p>
                                        )}
                                    </div>

                                    {/* Academic year */}
                                    <div className="space-y-2">
                                        <SectionLabel required>Academic Year</SectionLabel>

                                        <div className="relative">
                                            <Select
                                                aria-label="Academic year"
                                                value={academicYear || null}
                                                onChange={(key) =>
                                                    setAcademicYear(key ? String(key) : "")
                                                }
                                                isDisabled={isOffering}
                                                placeholder="Select an academic year"
                                            >
                                                <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                                                    <SelectValue />
                                                </SelectTrigger>

                                                <SelectContent>
                                                    {ACADEMIC_YEAR_OPTIONS.map((option) => (
                                                        <SelectItem
                                                            key={option.id}
                                                            id={option.id}
                                                            textValue={option.label}
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <ClearButton
                                                label="academic year"
                                                visible={!!academicYear}
                                                disabled={isOffering}
                                                onClear={() => setAcademicYear("")}
                                            />
                                        </div>
                                    </div>

                                    {/* Academic term */}
                                    <div className="space-y-2">
                                        <SectionLabel required>Academic Term</SectionLabel>

                                        <div className="relative">
                                            <Select
                                                aria-label="Academic term"
                                                value={academicTerm || null}
                                                onChange={(key) =>
                                                    setAcademicTerm(key ? String(key) : "")
                                                }
                                                isDisabled={isOffering}
                                                placeholder="Select an academic term"
                                            >
                                                <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                                                    <SelectValue />
                                                </SelectTrigger>

                                                <SelectContent>
                                                    {ACADEMIC_TERM_OPTIONS.map((option) => (
                                                        <SelectItem
                                                            key={option.id}
                                                            id={option.id}
                                                            textValue={option.label}
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <ClearButton
                                                label="academic term"
                                                visible={!!academicTerm}
                                                disabled={isOffering}
                                                onClear={() => setAcademicTerm("")}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Footer */}
                        <DialogFooter className="gap-2 border-t bg-muted/40 px-6 py-4 sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                className="font-semibold"
                                isDisabled={isOffering}
                                onClick={() => handleDialogChange(false)}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="button"
                                className="min-w-36 gap-2 font-semibold"
                                isDisabled={
                                    !selectedTermId ||
                                    !selectedDisciplineId ||
                                    !academicTerm ||
                                    !academicYear ||
                                    isOffering ||
                                    isLoadingTerms ||
                                    isLoadingDisciplines ||
                                    noTerms ||
                                    noDisciplines
                                }
                                onClick={handleOfferCourse}
                            >
                                <CheckCircle2 className="size-4" />
                                {isOffering ? "Offering..." : "Confirm Offer"}
                            </Button>
                        </DialogFooter>
                    </AriaDialog>
                </Modal>
            </ModalOverlay>
        </>
    );
}