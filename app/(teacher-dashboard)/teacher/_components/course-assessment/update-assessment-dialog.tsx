"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { AlertCircle, ChevronDown, Loader2, Pencil, Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Adjust to where your shared component lives


import { useUpdateCourseAssessment } from "@/hooks/ca.hook";
import type {
    CourseAssessment,
    IUpdateCourseAssessment,
} from "@/types/ca.types";
import { AssessmentSection, AssessmentStatus, AssessmentType } from "@/types/assesment.types";
import {
    ASSESSMENT_SECTIONS,
    ASSESSMENT_STATUSES,
    ASSESSMENT_TYPES,
    isSectionExempt,
    toNumber,
} from "@/lib/assesment.utils";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";


interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    assessment: CourseAssessment;
}

const selectClass =
    "flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-9 text-sm shadow-xs transition-colors " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary";

// The form is only mounted while open, so it always starts with fresh values
export default function UpdateAssessmentDialog({ open, onOpenChange, assessment }: Props) {
    if (!open) return null;

    return <DialogBody onOpenChange={onOpenChange} assessment={assessment} />;
}

function DialogBody({
    onOpenChange,
    assessment,
}: Omit<Props, "open">) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingPayload, setPendingPayload] = useState<IUpdateCourseAssessment | null>(null);

    const { mutateAsync: updateAssessment, isPending } = useUpdateCourseAssessment(
        assessment.id
    );

    const form = useForm({
        defaultValues: {
            name: assessment.name,
            type: assessment.type as AssessmentType,
            maxMarks: String(toNumber(assessment.maxMarks)),
            section: (assessment.section ?? "") as AssessmentSection | "",
            status: assessment.status as AssessmentStatus,
            isRequired: assessment.isRequired,
        },

        // Step 1: form is valid -> ask for confirmation
        onSubmit: async ({ value }) => {
            setPendingPayload({
                name: value.name.trim(),
                type: value.type,
                maxMarks: Number(value.maxMarks),
                section: isSectionExempt(value.type) ? null : value.section || null,
                status: value.status,
                isRequired: value.isRequired,
            });
            setConfirmOpen(true);
        },
    });

    // Step 2: confirmed -> send to the backend
    const handleConfirm = async () => {
        if (!pendingPayload) return;

        try {
            await updateAssessment(pendingPayload);

            toast.success("Assessment updated successfully.");
            setConfirmOpen(false);
            onOpenChange(false);
        } catch (error) {
            console.error("Update assessment error:", error);
            toast.error("Failed to update assessment.");
        }
    };

    // Close on Escape (unless saving or confirming)
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !isPending && !confirmOpen) onOpenChange(false);
        };

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isPending, confirmOpen, onOpenChange]);

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !isPending) {
                        onOpenChange(false);
                    }
                }}
            >
                <form
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="update-assessment-title"
                    noValidate
                    className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl"
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        void form.handleSubmit();
                    }}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b bg-gradient-to-r from-cyan-50 to-transparent px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-cyan-700 text-white shadow-sm">
                                <Pencil className="size-5" />
                            </div>

                            <div>
                                <h2
                                    id="update-assessment-title"
                                    className="text-lg font-semibold leading-tight"
                                >
                                    Update Assessment
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Change the details of this assessment
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            disabled={isPending}
                            className="rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
                            aria-label="Close dialog"
                        >
                            <X className="size-5" />
                        </button>
                    </div>

                    {/* Fields */}
                    <div className="grid gap-5 overflow-y-auto p-6 sm:grid-cols-2">
                        <form.Field
                            name="name"
                            validators={{
                                onChange: ({ value }) =>
                                    value.trim().length < 2 ? "Enter a valid name" : undefined,
                            }}
                        >
                            {(field) => (
                                <Field
                                    id="name"
                                    label="Assessment name"
                                    className="sm:col-span-2"
                                    errors={field.state.meta.errors}
                                >
                                    <Input
                                        id="name"
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) => field.handleChange(event.target.value)}
                                    />
                                </Field>
                            )}
                        </form.Field>

                        <form.Field name="type">
                            {(field) => (
                                <Field id="type" label="Type" errors={field.state.meta.errors}>
                                    <SelectShell>
                                        <select
                                            id="type"
                                            className={selectClass}
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(event) =>
                                                field.handleChange(event.target.value as AssessmentType)
                                            }
                                        >
                                            {ASSESSMENT_TYPES.map((type) => (
                                                <option key={type.value} value={type.value}>
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>
                                    </SelectShell>
                                </Field>
                            )}
                        </form.Field>

                        <form.Field name="status">
                            {(field) => (
                                <Field id="status" label="Status" errors={field.state.meta.errors}>
                                    <SelectShell>
                                        <select
                                            id="status"
                                            className={selectClass}
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(event) =>
                                                field.handleChange(event.target.value as AssessmentStatus)
                                            }
                                        >
                                            {ASSESSMENT_STATUSES.map((status) => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </SelectShell>
                                </Field>
                            )}
                        </form.Field>

                        <form.Field
                            name="maxMarks"
                            validators={{
                                onChange: ({ value }) => {
                                    const number = Number(value);
                                    return !value.trim() || !Number.isFinite(number) || number <= 0
                                        ? "Enter a number greater than 0"
                                        : undefined;
                                },
                            }}
                        >
                            {(field) => (
                                <Field
                                    id="maxMarks"
                                    label="Max marks"
                                    errors={field.state.meta.errors}
                                >
                                    <Input
                                        id="maxMarks"
                                        type="number"
                                        min={0}
                                        step="any"
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) => field.handleChange(event.target.value)}
                                    />
                                </Field>
                            )}
                        </form.Field>

                        {/* Section: only for types that belong to one */}
                        <form.Subscribe selector={(state) => state.values.type}>
                            {(type) =>
                                isSectionExempt(type) ? (
                                    <p className="self-end pb-2.5 text-xs text-muted-foreground">
                                        This type does not belong to a section.
                                    </p>
                                ) : (
                                    <form.Field
                                        name="section"
                                        validators={{
                                            onChangeListenTo: ["type"],
                                            onChange: ({ value, fieldApi }) =>
                                                value || isSectionExempt(fieldApi.form.getFieldValue("type"))
                                                    ? undefined
                                                    : "Select a section",
                                        }}
                                    >
                                        {(field) => (
                                            <Field
                                                id="section"
                                                label="Section"
                                                errors={field.state.meta.errors}
                                            >
                                                <SelectShell>
                                                    <select
                                                        id="section"
                                                        className={selectClass}
                                                        value={field.state.value}
                                                        onBlur={field.handleBlur}
                                                        onChange={(event) =>
                                                            field.handleChange(
                                                                event.target.value as AssessmentSection | ""
                                                            )
                                                        }
                                                    >
                                                        <option value="">Select section</option>
                                                        {ASSESSMENT_SECTIONS.map((section) => (
                                                            <option key={section.value} value={section.value}>
                                                                {section.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </SelectShell>
                                            </Field>
                                        )}
                                    </form.Field>
                                )
                            }
                        </form.Subscribe>

                        <form.Field name="isRequired">
                            {(field) => (
                                <label className="flex cursor-pointer items-center gap-2.5 sm:col-span-2">
                                    <input
                                        type="checkbox"
                                        className="size-4 rounded border-slate-300 accent-cyan-700"
                                        checked={field.state.value}
                                        onChange={(event) => field.handleChange(event.target.checked)}
                                    />
                                    <span className="text-sm font-medium">
                                        Students must attempt this assessment
                                    </span>
                                </label>
                            )}
                        </form.Field>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col-reverse gap-3 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            isDisabled={isPending}
                        >
                            Cancel
                        </Button>

                        <Button type="submit" isDisabled={isPending}>
                            {isPending ? (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            ) : (
                                <Save className="mr-2 size-4" />
                            )}
                            Save changes
                        </Button>
                    </div>
                </form>
            </div>

            <ConfirmSubmitDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                onConfirm={handleConfirm}
                isLoading={isPending}
                title="Confirm Assessment Update"
                description={`Are you sure you want to update "${assessment.name}"? The new details will replace the current ones.`}
                confirmText="Confirm & Update"
            />
        </>
    );
}

// --------------------------------------------------
// Small helpers
// --------------------------------------------------

function Field({
    id,
    label,
    errors,
    className,
    children,
}: {
    id: string;
    label: string;
    errors: unknown[];
    className?: string;
    children: ReactNode;
}) {
    const message = errors
        .map((error) =>
            typeof error === "string" ? error : (error as { message?: string })?.message
        )
        .filter(Boolean)
        .join(", ");

    return (
        <div className={`space-y-1.5 ${className ?? ""}`}>
            <Label htmlFor={id} className="text-sm font-medium">
                {label}
                <span className="ml-0.5 text-destructive">*</span>
            </Label>

            {children}

            {message && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                    <AlertCircle className="size-3.5 shrink-0" />
                    {message}
                </p>
            )}
        </div>
    );
}

function SelectShell({ children }: { children: ReactNode }) {
    return (
        <div className="relative">
            {children}
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
    );
}