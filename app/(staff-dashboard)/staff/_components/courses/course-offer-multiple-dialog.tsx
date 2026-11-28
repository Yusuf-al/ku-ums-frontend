"use client";

import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, X } from "lucide-react";

import type { ICourse, ICourseTerm } from "@/types/course.types";
import { useDisciplines } from "@/hooks/discipline.hooks";

import { Button } from "@/components/ui/button";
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
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";

interface IDisciplineOption {
    id: string;
    name: string;
    code?: string;
}

interface CourseOfferMultipleDialogProps {
    courses: ICourse[];
    terms: ICourseTerm[];
    isLoadingTerms: boolean;
    isOffering: boolean;
    onOfferMultipleCourses: (
        courseIds: string[],
        disciplineId: string,
        termId: string,
        academicTerm: string,
        academicYear: string,
    ) => Promise<void>;
    onClose: () => void;
}

const SELECT_TRIGGER_CLASS =
    "h-auto min-h-10 w-full py-2 text-left [&>span]:line-clamp-none [&>span]:whitespace-normal [&>span]:break-words";

const ACADEMIC_TERM_OPTIONS = ["1st Term", "2nd Term", "Short Term"] as const;
const ACADEMIC_YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year"] as const;

function Label({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70">
            {children}
            <span className="ml-1 text-destructive">*</span>
        </p>
    );
}

export default function CourseOfferMultipleDialog({
    courses,
    terms,
    isLoadingTerms,
    isOffering,
    onOfferMultipleCourses,
    onClose,
}: CourseOfferMultipleDialogProps) {
    const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
    const [search, setSearch] = useState("");
    const [selectedTermId, setSelectedTermId] = useState("");
    const [selectedDisciplineId, setSelectedDisciplineId] = useState("");
    const [academicTerm, setAcademicTerm] = useState<string>(ACADEMIC_TERM_OPTIONS[0]);
    const [academicYear, setAcademicYear] = useState<string>(ACADEMIC_YEAR_OPTIONS[0]);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { data: disciplinesResponse, isLoading: isLoadingDisciplines } =
        useDisciplines();
    const disciplines: IDisciplineOption[] = disciplinesResponse?.data ?? [];

    // Only active courses can be offered
    const activeCourses = useMemo(
        () => courses.filter((c) => c.status === "ACTIVE" && !c.isOffered),
        [courses],
    );

    const filteredCourses = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return activeCourses;
        return activeCourses.filter(
            (c) =>
                c.courseCode.toLowerCase().includes(q) ||
                c.title.toLowerCase().includes(q),
        );
    }, [activeCourses, search]);

    const allFilteredSelected =
        filteredCourses.length > 0 &&
        filteredCourses.every((c) => selectedCourseIds.includes(c.id));

    const toggleCourse = (id: string) =>
        setSelectedCourseIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );

    const toggleAllFiltered = () => {
        const filteredIds = filteredCourses.map((c) => c.id);
        setSelectedCourseIds((prev) =>
            allFilteredSelected
                ? prev.filter((id) => !filteredIds.includes(id))
                : [...new Set([...prev, ...filteredIds])],
        );
    };

    const canSubmit =
        selectedCourseIds.length > 0 &&
        !!selectedTermId &&
        !!selectedDisciplineId &&
        !!academicTerm &&
        !!academicYear &&
        !isOffering &&
        !isLoadingTerms &&
        !isLoadingDisciplines;

    const handleClose = () => {
        if (isOffering) return;
        onClose();
    };

    const handleConfirm = async () => {
        try {
            await onOfferMultipleCourses(
                selectedCourseIds,
                selectedDisciplineId,
                selectedTermId,
                academicTerm,
                academicYear,
            );
            setConfirmOpen(false);
            onClose();
        } catch {
            // Parent shows the error toast. Close only the confirm dialog so the user can retry.
            setConfirmOpen(false);
        }
    };

    return (
        <ModalOverlay
            isOpen
            onOpenChange={(open) => !open && handleClose()}
            isDismissable={!isOffering && !confirmOpen}
            isKeyboardDismissDisabled={isOffering || confirmOpen}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
            <Modal className="w-full outline-none sm:max-w-4xl">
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
                                        Offer Multiple Courses
                                    </DialogTitle>
                                    <DialogDescription className="mt-1">
                                        Select the courses, then choose the
                                        discipline, term session, academic year
                                        and academic term.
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
                            onClick={handleClose}
                        >
                            <X className="size-4" />
                        </Button>
                    </div>

                    {/* Body */}
                    <div className="space-y-6 overflow-y-auto px-6 py-6">
                        {/* Offer details */}
                        <section className="space-y-3">
                            <h4 className="text-sm font-extrabold tracking-tight">
                                Offer details
                            </h4>

                            <div className="grid gap-5 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>Offer to Discipline</Label>
                                    <Select
                                        aria-label="Discipline"
                                        value={selectedDisciplineId || null}
                                        onChange={(key) =>
                                            setSelectedDisciplineId(key ? String(key) : "")
                                        }
                                        isDisabled={isLoadingDisciplines || isOffering || disciplines.length === 0}
                                        placeholder={
                                            isLoadingDisciplines
                                                ? "Loading disciplines..."
                                                : "Select a discipline"
                                        }
                                    >
                                        <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="w-fit">
                                            {disciplines.map((d) => (
                                                <SelectItem key={d.id} id={d.id} textValue={d.name}>
                                                    {d.name}
                                                    {d.code ? ` (${d.code})` : ""}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Term Session</Label>
                                    <Select
                                        aria-label="Term session"
                                        value={selectedTermId || null}
                                        onChange={(key) =>
                                            setSelectedTermId(key ? String(key) : "")
                                        }
                                        isDisabled={isLoadingTerms || isOffering || terms.length === 0}
                                        placeholder={
                                            isLoadingTerms
                                                ? "Loading terms..."
                                                : terms.length === 0
                                                    ? "No terms available"
                                                    : "Select a term session"
                                        }
                                    >
                                        <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {terms.map((t) => (
                                                <SelectItem
                                                    key={t.id}
                                                    id={t.id}
                                                    textValue={`${t.name} — ${t.academicSession}`}
                                                >
                                                    {t.name} — {t.academicSession}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Academic Year</Label>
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
                                            {ACADEMIC_YEAR_OPTIONS.map((y) => (
                                                <SelectItem key={y} id={y} textValue={y}>
                                                    {y}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Academic Term</Label>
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
                                            {ACADEMIC_TERM_OPTIONS.map((t) => (
                                                <SelectItem key={t} id={t} textValue={t}>
                                                    {t}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </section>

                        {/* Course checklist */}
                        <section className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h4 className="text-sm font-extrabold tracking-tight">
                                    Select courses{" "}
                                    <span className="font-medium text-muted-foreground">
                                        ({selectedCourseIds.length} selected)
                                    </span>
                                </h4>

                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by code or title..."
                                    className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40 sm:w-64"
                                />
                            </div>

                            <div className="overflow-hidden rounded-xl border">
                                <label className="flex cursor-pointer items-center gap-3 border-b bg-muted/40 px-4 py-3 text-sm font-semibold">
                                    <input
                                        type="checkbox"
                                        className="size-4 accent-primary"
                                        checked={allFilteredSelected}
                                        onChange={toggleAllFiltered}
                                        disabled={isOffering || filteredCourses.length === 0}
                                    />
                                    Select all ({filteredCourses.length})
                                </label>

                                <ul className="max-h-72 divide-y overflow-y-auto">
                                    {filteredCourses.length === 0 && (
                                        <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                                            No active courses found.
                                        </li>
                                    )}

                                    {filteredCourses.map((course) => (

                                        <li key={course.id}>
                                            <label className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm hover:bg-muted/40">
                                                <input
                                                    type="checkbox"
                                                    className="size-4 accent-primary"
                                                    checked={selectedCourseIds.includes(course.id)}
                                                    onChange={() => toggleCourse(course.id)}
                                                    disabled={isOffering}
                                                />
                                                <span className="rounded bg-primary px-2 py-0.5 font-mono text-xs font-bold uppercase text-primary-foreground">
                                                    {course.courseCode}
                                                </span>
                                                <span className="min-w-0 flex-1 truncate font-medium">
                                                    {course.title}
                                                </span>
                                                <span className="min-w-0 flex-1 truncate font-medium">
                                                    {course.isOffered}
                                                </span>
                                                <span className="shrink-0 text-xs text-muted-foreground">
                                                    {course.credit} cr · {course.discipline.name}
                                                </span>
                                            </label>
                                        </li>
                                    ))}
                                </ul>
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
                            onClick={handleClose}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="button"
                            className="min-w-40 gap-2 font-semibold"
                            isDisabled={!canSubmit}
                            onClick={() => setConfirmOpen(true)}
                        >
                            <CheckCircle2 className="size-4" />
                            Offer {selectedCourseIds.length || ""} Course
                            {selectedCourseIds.length === 1 ? "" : "s"}
                        </Button>
                    </DialogFooter>
                </AriaDialog>
            </Modal>

            {/* Rendered inside the overlay so it stays interactive above the modal */}
            <ConfirmSubmitDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                onConfirm={handleConfirm}
                isLoading={isOffering}
                title="Confirm course offer"
                description={`You are about to offer ${selectedCourseIds.length} course${selectedCourseIds.length === 1 ? "" : "s"} to the selected discipline, term session, academic year and term. Do you want to continue?`}
                confirmText="Yes, offer courses"
            />
        </ModalOverlay>
    );
}