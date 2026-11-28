
"use client";

import { useForm } from "@tanstack/react-form";
import { useCreateCourse } from "@/hooks/courses.hook";


import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import DisciplineSelect from "./discipline-select";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { CreateCoursePayload, createCourseValidationSchema } from "../../dashboard/courses/create/course.validation";
import { ICourse } from "@/types/course.types";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { useState } from "react";
import { toast } from "sonner";


export default function CreateCourseForm() {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingCourse, setPendingCourse] =
        useState<CreateCoursePayload | null>(null);
    const {
        mutateAsync: createCourse,
        isPending: creating,
        error: createError,
    } = useCreateCourse();

    const {
        data: disciplineResponse,
        isPending: disciplinesLoading,
        isError: disciplinesError,
    } = useDisciplines();

    const disciplines = disciplineResponse?.data ?? [];

    const form = useForm({
        defaultValues: {
            courseCode: "",
            title: "",
            description: "",
            credit: "",
            disciplineId: "",
            isOffered: false,
            status: "ACTIVE",
        },

        validators: {
            onSubmit: createCourseValidationSchema,
        },

        onSubmit: async ({ value }) => {
            const payload = createCourseValidationSchema.parse(value);

            setPendingCourse(payload);
            setConfirmOpen(true);
        },
    });

    const handleConfirm = async () => {
        if (!pendingCourse) return;

        try {
            await createCourse(pendingCourse as ICourse);
            toast.success("New Course has been added in the list")

            form.reset();
            setPendingCourse(null);
            setConfirmOpen(false);
        } catch {
            // Keep the dialog open so the user can retry.
            // Your existing createError displays the API error.
        }
    };

    const selectedDiscipline = disciplines.find(
        (discipline: any) => discipline.id === pendingCourse?.disciplineId,
    );
    const confirmationDescription = pendingCourse
        ? [
            `Course Code: ${pendingCourse.courseCode}`,
            `Title: ${pendingCourse.title}`,
            `Discipline: ${selectedDiscipline
                ? `${selectedDiscipline.code} — ${selectedDiscipline.name}`
                : pendingCourse.disciplineId
            }`,
            `Credit: ${pendingCourse.credit}`,
            `Description: ${pendingCourse.description || "Not provided"}`,
            `Status: ${pendingCourse.status}`,
            `Offered Immediately: ${pendingCourse.isOffered ? "Yes" : "No"}`,
        ].join(" | ")
        : "Please review the course details before creating the course.";

    return (
        <>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void form.handleSubmit();
                }}
                className="space-y-6"
            >
                <FieldGroup className="grid gap-5 sm:grid-cols-2">
                    {/* Course Code */}
                    <form.Field name="courseCode">
                        {(field) => {
                            const invalid =
                                field.state.meta.isTouched &&
                                !field.state.meta.isValid;

                            return (
                                <Field data-invalid={invalid} className="gap-2">
                                    <FieldLabel htmlFor={field.name}>
                                        Course Code <span className="text-[#F58220]">*</span>
                                    </FieldLabel>

                                    <Input
                                        id={field.name}
                                        name={field.name}
                                        value={field.state.value}
                                        onChange={(event) =>
                                            field.handleChange(event.target.value)
                                        }
                                        onBlur={field.handleBlur}
                                        placeholder="e.g. CSE 1201"
                                        aria-invalid={invalid}
                                    />

                                    {invalid && (
                                        <FieldError errors={field.state.meta.errors} />
                                    )}
                                </Field>
                            );
                        }}
                    </form.Field>

                    {/* Course Title */}
                    <form.Field name="title">
                        {(field) => {
                            const invalid =
                                field.state.meta.isTouched &&
                                !field.state.meta.isValid;

                            return (
                                <Field data-invalid={invalid} className="gap-2">
                                    <FieldLabel htmlFor={field.name}>
                                        Course Title <span className="text-[#F58220]">*</span>
                                    </FieldLabel>

                                    <Input
                                        id={field.name}
                                        name={field.name}
                                        value={field.state.value}
                                        onChange={(event) =>
                                            field.handleChange(event.target.value)
                                        }
                                        onBlur={field.handleBlur}
                                        placeholder="e.g. Object Oriented Programming"
                                        aria-invalid={invalid}
                                    />

                                    {invalid && (
                                        <FieldError errors={field.state.meta.errors} />
                                    )}
                                </Field>
                            );
                        }}
                    </form.Field>

                    {/* Discipline */}
                    <form.Field name="disciplineId">
                        {(field) => {
                            const invalid =
                                field.state.meta.isTouched &&
                                !field.state.meta.isValid;

                            return (
                                <DisciplineSelect
                                    value={field.state.value}
                                    disciplines={disciplines}
                                    loading={disciplinesLoading}
                                    invalid={invalid}
                                    errors={field.state.meta.errors}
                                    onChange={field.handleChange}
                                    onBlur={field.handleBlur}
                                />
                            );
                        }}
                    </form.Field>

                    {/* Credit */}
                    <form.Field name="credit">
                        {(field) => {
                            const invalid =
                                field.state.meta.isTouched &&
                                !field.state.meta.isValid;

                            return (
                                <Field data-invalid={invalid} className="gap-2">
                                    <FieldLabel htmlFor={field.name}>
                                        Credit <span className="text-[#F58220]">*</span>
                                    </FieldLabel>

                                    <Input
                                        id={field.name}
                                        name={field.name}
                                        type="number"
                                        min="0.01"
                                        max="99.99"
                                        step="0.01"
                                        value={field.state.value}
                                        onChange={(event) =>
                                            field.handleChange(event.target.value)
                                        }
                                        onBlur={field.handleBlur}
                                        placeholder="e.g. 3.00"
                                        aria-invalid={invalid}
                                    />

                                    {invalid && (
                                        <FieldError errors={field.state.meta.errors} />
                                    )}
                                </Field>
                            );
                        }}
                    </form.Field>

                    {/* Description */}
                    <form.Field name="description">
                        {(field) => (
                            <Field className="gap-2 sm:col-span-2">
                                <FieldLabel htmlFor={field.name}>
                                    Description
                                </FieldLabel>

                                <Textarea
                                    id={field.name}
                                    name={field.name}
                                    value={field.state.value}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                    onBlur={field.handleBlur}
                                    placeholder="Enter course description..."
                                    rows={4}
                                />
                            </Field>
                        )}
                    </form.Field>

                    {/* Status */}
                    <form.Field name="status">
                        {(field) => (
                            <Field className="gap-2">
                                <FieldLabel htmlFor={field.name}>
                                    Course Status
                                </FieldLabel>

                                <select
                                    id={field.name}
                                    value={field.state.value}
                                    onChange={(event) =>
                                        field.handleChange(
                                            event.target.value as
                                            | "ACTIVE"
                                            | "ARCHIVED"
                                            | "INACTIVE",
                                        )
                                    }
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                    <option value="ARCHIVED">Archived</option>
                                </select>
                            </Field>
                        )}
                    </form.Field>

                    {/* Is Offered */}
                    <form.Field name="isOffered">
                        {(field) => (
                            <Field className="gap-2">
                                <FieldLabel>Offering Availability</FieldLabel>

                                <label className="flex min-h-10 items-center gap-3 rounded-md border px-3">
                                    <input
                                        type="checkbox"
                                        checked={field.state.value}
                                        onChange={(event) =>
                                            field.handleChange(event.target.checked)
                                        }
                                        className="size-4 accent-[#00aeef]"
                                    />

                                    <span className="text-sm">
                                        Offer this course immediately
                                    </span>
                                </label>

                                <p className="text-xs text-muted-foreground">
                                    Disabled by default. You can offer the course later.
                                </p>
                            </Field>
                        )}
                    </form.Field>
                </FieldGroup>

                {disciplinesError && (
                    <p className="text-sm text-destructive">
                        Failed to load disciplines. Please try again.
                    </p>
                )}

                {createError && (
                    <p className="text-sm text-destructive">
                        Failed to create the course. Please check your information and try again.
                    </p>
                )}

                <div className="flex justify-end gap-3 border-t pt-5">
                    <Button
                        type="button"
                        variant="outline"
                        isDisabled={creating}
                        onClick={() => form.reset()}
                    >
                        Reset
                    </Button>

                    <Button
                        type="submit"
                        isDisabled={creating || disciplinesLoading || disciplinesError}
                        className="bg-[#00aeef] text-white hover:bg-[#0098d1]"
                    >
                        Review Course
                    </Button>
                </div>
            </form>
            <ConfirmSubmitDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                onConfirm={handleConfirm}
                isLoading={creating}
                title="Confirm Course Creation"
                description={confirmationDescription}
                confirmText="Confirm & Create Course"
            />
        </>
    );
}
