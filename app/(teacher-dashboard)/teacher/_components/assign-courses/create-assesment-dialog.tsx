"use client";

import { useEffect, type ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { AlertCircle, ChevronDown, ClipboardList, Loader2, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useCreateCourseAssessment } from "@/hooks/courses.hook";
import { AssessmentStatus, AssessmentType } from "@/types/assesment.types";
import { ASSESSMENT_STATUSES, ASSESSMENT_TYPES } from "@/lib/assesment.utils";



interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    courseId: string;
    /** Weight already used by existing assessments, so the total can't pass 100% */
    allocatedWeight: number;
}

// Form values are kept as strings (inputs return strings) and converted on submit
interface FormValues {
    name: string;
    type: AssessmentType | "";
    maxMarks: string;
    weightPercentage: string;
    status: AssessmentStatus;
    isRequired: boolean;
}

const defaultValues: FormValues = {
    name: "",
    type: "",
    maxMarks: "",
    weightPercentage: "",
    status: "PLANNED",
    isRequired: true,
};

const selectClass =
    "flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 pr-9 text-sm shadow-xs transition-colors " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary " +
    "disabled:cursor-not-allowed disabled:opacity-60";

export default function CreateAssessmentDialog({
    open,
    onOpenChange,
    courseId,
    allocatedWeight,
}: Props) {
    const { mutateAsync: createAssessment, isPending } =
        useCreateCourseAssessment(courseId);

    const remainingWeight = Math.max(100 - allocatedWeight, 0);

    const form = useForm({
        defaultValues,

        onSubmit: async ({ value }) => {
            try {
                await createAssessment({
                    name: value.name.trim(),
                    type: value.type as AssessmentType,
                    maxMarks: Number(value.maxMarks),
                    weightPercentage: Number(value.weightPercentage),
                    status: value.status,
                    isRequired: value.isRequired,
                });

                toast.success("Assessment created successfully.");
                onOpenChange(false);
            } catch (error) {
                console.error("Create assessment error:", error);
                toast.error("Failed to create assessment.");
            }
        },
    });

    // Fresh form every time the dialog opens
    useEffect(() => {
        if (open) form.reset();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    // Close on Escape
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !isPending) onOpenChange(false);
        };

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, isPending, onOpenChange]);

    if (!open) return null;

    return (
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
                aria-labelledby="create-assessment-title"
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
                            <ClipboardList className="size-5" />
                        </div>

                        <div>
                            <h2
                                id="create-assessment-title"
                                className="text-lg font-semibold leading-tight"
                            >
                                New Assessment
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {remainingWeight}% of the weight is still available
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
                    {/* Name */}
                    <form.Field
                        name="name"
                        validators={{
                            onChange: ({ value }) => {
                                if (!value.trim()) return "Name is required";
                                if (value.trim().length < 2) return "Name is too short";
                                return undefined;
                            },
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
                                    placeholder="e.g. Class Test 1"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                />
                            </Field>
                        )}
                    </form.Field>

                    {/* Type */}
                    <form.Field
                        name="type"
                        validators={{
                            onChange: ({ value }) => (value ? undefined : "Select a type"),
                        }}
                    >
                        {(field) => (
                            <Field
                                id="type"
                                label="Type"
                                errors={field.state.meta.errors}
                            >
                                <SelectShell>
                                    <select
                                        id="type"
                                        className={selectClass}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) =>
                                            field.handleChange(
                                                event.target.value as AssessmentType | ""
                                            )
                                        }
                                    >
                                        <option value="">Select type</option>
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

                    {/* Status */}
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

                    {/* Max marks */}
                    <form.Field
                        name="maxMarks"
                        validators={{
                            onChange: ({ value }) => {
                                if (!value.trim()) return "Max marks is required";
                                const number = Number(value);
                                if (!Number.isFinite(number) || number <= 0) {
                                    return "Enter a number greater than 0";
                                }
                                return undefined;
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
                                    placeholder="e.g. 20"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                />
                            </Field>
                        )}
                    </form.Field>

                    {/* Weight */}
                    <form.Field
                        name="weightPercentage"
                        validators={{
                            onChange: ({ value }) => {
                                if (!value.trim()) return "Weight is required";
                                const number = Number(value);
                                if (!Number.isFinite(number) || number <= 0) {
                                    return "Enter a number greater than 0";
                                }
                                if (number > remainingWeight) {
                                    return `Only ${remainingWeight}% is available`;
                                }
                                return undefined;
                            },
                        }}
                    >
                        {(field) => (
                            <Field
                                id="weightPercentage"
                                label="Weight (%)"
                                errors={field.state.meta.errors}
                            >
                                <Input
                                    id="weightPercentage"
                                    type="number"
                                    min={0}
                                    max={100}
                                    step="any"
                                    placeholder="e.g. 10"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                />
                            </Field>
                        )}
                    </form.Field>

                    {/* Required */}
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
                            <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            <>
                                <Plus className="mr-2 size-4" />
                                Create assessment
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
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