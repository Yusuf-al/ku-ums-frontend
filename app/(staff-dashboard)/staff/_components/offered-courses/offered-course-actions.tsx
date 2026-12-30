"use client";

import { useState } from "react";
import { Ban, Eye, Pencil } from "lucide-react";
import { toast } from "sonner";

import ButtonLink from "@/components/shared/ButtonLink";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { Button } from "@/components/ui/button";
import {
    useCancelOfferedCourse,
    useUpdateOfferedCourse,
} from "@/hooks/courses.hook";
import type { IOfferedCourse } from "@/types/offered-course.types";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const TERMS = ["1st Term", "2nd Term", "Short Term"];

const SELECT_CLASS =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand/40";

const plural = (count: number, one: string, many: string) =>
    `${count} ${count === 1 ? one : many}`;

interface OfferedCourseActionsProps {
    offeredCourse: IOfferedCourse;
    detailsHref: string;
}

/** View, change and cancel one offered course */
export default function OfferedCourseActions({
    offeredCourse,
    detailsHref,
}: OfferedCourseActionsProps) {
    const [open, setOpen] = useState<"change" | "cancel" | null>(null);
    const { course, _count } = offeredCourse;
    const name = `${course.courseCode} – ${course.title}`;

    const students = _count?.studentRegistrations ?? 0;
    const locked =
        students > 0
            ? `${plural(students, "student has", "students have")} already registered`
            : null;

    const close = () => setOpen(null);

    return (
        <div className="flex items-center justify-center gap-1">
            <ButtonLink
                href={detailsHref}
                aria-label={`View ${course.title} details`}
                title="View details"
                variant="ghost"
                size="icon"
            >
                <Eye />
            </ButtonLink>

            {/* The title is on the span: a disabled button shows no tooltip */}
            <span title={locked ? `Cannot change: ${locked}` : "Change year or term"}>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Change year or term of ${course.title}`}
                    isDisabled={!!locked}
                    onClick={() => setOpen("change")}
                >
                    <Pencil />
                </Button>
            </span>

            <span title={locked ? `Cannot cancel: ${locked}` : "Cancel offer"}>
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Cancel the offer of ${course.title}`}
                    isDisabled={!!locked}
                    onClick={() => setOpen("cancel")}
                >
                    <Ban />
                </Button>
            </span>

            {open === "change" && (
                <ChangeDialog offeredCourse={offeredCourse} name={name} onClose={close} />
            )}
            {open === "cancel" && (
                <CancelDialog offeredCourse={offeredCourse} name={name} onClose={close} />
            )}
        </div>
    );
}

interface DialogProps {
    offeredCourse: IOfferedCourse;
    name: string;
    onClose: () => void;
}

function CancelDialog({ offeredCourse, name, onClose }: DialogProps) {
    const { mutateAsync, isPending } = useCancelOfferedCourse();
    const classes = offeredCourse._count?.classSchedules ?? 0;
    const teachers = offeredCourse.instructorIds.length;

    const removed = [
        classes > 0 && plural(classes, "weekly class", "weekly classes"),
        teachers > 0 && plural(teachers, "teacher assignment", "teacher assignments"),
        "its chat group, if it has one",
    ].filter(Boolean);

    const handleConfirm = async () => {
        try {
            await mutateAsync(offeredCourse.id);
            toast.success(`${name} is no longer offered`);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to cancel the offer",
            );
        }
        onClose();
    };

    return (
        <ConfirmSubmitDialog
            open
            onOpenChange={onClose}
            onConfirm={handleConfirm}
            isLoading={isPending}
            title="Cancel this offer?"
            description={`${name} will no longer be offered to ${offeredCourse.academicYear}, ${offeredCourse.academicTerm}. You can offer it again later.`}
            confirmText="Cancel offer"
            loadingText="Cancelling..."
            cancelText="Keep it"
            destructive
        >
            <p className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                Also deleted: {removed.join(", ")}.
            </p>
        </ConfirmSubmitDialog>
    );
}

function ChangeDialog({ offeredCourse, name, onClose }: DialogProps) {
    const { mutateAsync, isPending } = useUpdateOfferedCourse();
    const [academicYear, setAcademicYear] = useState(offeredCourse.academicYear);
    const [academicTerm, setAcademicTerm] = useState(offeredCourse.academicTerm);

    const unchanged =
        academicYear === offeredCourse.academicYear &&
        academicTerm === offeredCourse.academicTerm;

    const handleConfirm = async () => {
        try {
            await mutateAsync({ id: offeredCourse.id, academicYear, academicTerm });
            toast.success(`${name} is now offered to ${academicYear}, ${academicTerm}`);
            onClose();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to change the offer",
            );
        }
    };

    return (
        <ConfirmSubmitDialog
            open
            onOpenChange={onClose}
            onConfirm={handleConfirm}
            isLoading={isPending}
            confirmDisabled={unchanged}
            title="Change offered course"
            description={`Choose the correct year and term for ${name}. Its teachers and class schedule are kept.`}
            confirmText="Save"
            loadingText="Saving..."
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium">
                    <span>Academic Year</span>
                    <select
                        className={SELECT_CLASS}
                        value={academicYear}
                        disabled={isPending}
                        onChange={(e) => setAcademicYear(e.target.value)}
                    >
                        {YEARS.map((year) => (
                            <option key={year}>{year}</option>
                        ))}
                    </select>
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                    <span>Academic Term</span>
                    <select
                        className={SELECT_CLASS}
                        value={academicTerm}
                        disabled={isPending}
                        onChange={(e) => setAcademicTerm(e.target.value)}
                    >
                        {TERMS.map((term) => (
                            <option key={term}>{term}</option>
                        ))}
                    </select>
                </label>
            </div>
        </ConfirmSubmitDialog>
    );
}
