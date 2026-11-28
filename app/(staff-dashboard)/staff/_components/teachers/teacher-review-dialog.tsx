"use client";

import { useEffect, type ReactNode } from "react";
import {
    X,
    ArrowLeft,
    Check,
    UserRound,
    Briefcase,
    MapPin,
    Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ICreateTeacher } from "@/types/teacher.types";

interface TeacherReviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    teacher: ICreateTeacher;
    /** Human-readable names shown instead of raw IDs */
    disciplineName?: string;
    schoolName?: string;
    isLoading: boolean;
    onConfirm: () => void;
}

const DESIGNATION_LABELS: Record<string, string> = {
    PROFESSOR: "Professor",
    ASSOCIATE_PROFESSOR: "Associate Professor",
    ASSISTANT_PROFESSOR: "Assistant Professor",
    LECTURER: "Lecturer",
    GUEST_LECTURER: "Guest Lecturer",
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});

const formatValue = (
    value: string | Date | undefined | null,
    type: "text" | "date" = "text"
): string => {
    if (value === undefined || value === null || value === "") {
        return "";
    }

    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? "" : dateFormatter.format(value);
    }

    if (type === "date") {
        // Parse as local date to avoid timezone shifts for YYYY-MM-DD
        const parsed = new Date(`${value}T00:00:00`);
        return Number.isNaN(parsed.getTime())
            ? value
            : dateFormatter.format(parsed);
    }

    return value;
};

interface ReviewField {
    label: string;
    value: string;
    fullWidth?: boolean;
}

interface ReviewSection {
    title: string;
    icon: ReactNode;
    fields: ReviewField[];
}

export default function TeacherReviewDialog({
    open,
    onOpenChange,
    teacher,
    disciplineName,
    schoolName,
    isLoading,
    onConfirm,
}: TeacherReviewDialogProps) {
    // Close on Escape (unless submitting)
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !isLoading) onOpenChange(false);
        };

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, isLoading, onOpenChange]);

    if (!open) return null;

    const sections: ReviewSection[] = [
        {
            title: "Professional Information",
            icon: <Briefcase className="size-4" />,
            fields: [
                { label: "School", value: schoolName ?? "" },
                { label: "Discipline", value: disciplineName ?? "" },
                {
                    label: "Designation",
                    value:
                        DESIGNATION_LABELS[teacher.designation] ??
                        teacher.designation ??
                        "",
                },
                {
                    label: "Joining Date",
                    value: formatValue(teacher.joiningDate, "date"),
                },
                {
                    label: "Office Location",
                    value: formatValue(teacher.officeLocation),
                    fullWidth: true,
                },
            ],
        },
        {
            title: "Personal Information",
            icon: <UserRound className="size-4" />,
            fields: [
                {
                    label: "Father's Name",
                    value: formatValue(teacher.fatherName),
                },
                {
                    label: "Mother's Name",
                    value: formatValue(teacher.motherName),
                },
                {
                    label: "Date of Birth",
                    value: formatValue(teacher.dateOfBirth, "date"),
                },
            ],
        },
        {
            title: "Address Information",
            icon: <MapPin className="size-4" />,
            fields: [
                { label: "District", value: formatValue(teacher.district) },
                { label: "Upazila", value: formatValue(teacher.upazilla) },
                {
                    label: "Full Address",
                    value: formatValue(teacher.address),
                    fullWidth: true,
                },
            ],
        },
    ];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isLoading) {
                    onOpenChange(false);
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="teacher-review-title"
                className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b bg-gradient-to-r from-primary/10 to-transparent px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                            <UserRound className="size-5" />
                        </div>

                        <div>
                            <h2
                                id="teacher-review-title"
                                className="text-lg font-semibold leading-tight"
                            >
                                Review Teacher Information
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Please verify the details before submitting.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                        className="rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
                        aria-label="Close dialog"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="space-y-5 overflow-y-auto p-6">
                    {sections.map((section) => (
                        <section key={section.title}>
                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                                <span className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    {section.icon}
                                </span>
                                {section.title}
                            </div>

                            <dl className="grid gap-x-6 gap-y-4 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2">
                                {section.fields.map((field) => (
                                    <div
                                        key={field.label}
                                        className={
                                            field.fullWidth
                                                ? "sm:col-span-2"
                                                : undefined
                                        }
                                    >
                                        <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                            {field.label}
                                        </dt>

                                        <dd
                                            className={`mt-1 break-words text-sm ${field.value
                                                ? "font-medium"
                                                : "italic text-muted-foreground"
                                                }`}
                                        >
                                            {field.value || "Not provided"}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    ))}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        isDisabled={isLoading}
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Go Back &amp; Edit
                    </Button>

                    <Button
                        type="button"
                        onClick={onConfirm}
                        isDisabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Creating Teacher...
                            </>
                        ) : (
                            <>
                                <Check className="mr-2 size-4" />
                                Confirm &amp; Create
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}