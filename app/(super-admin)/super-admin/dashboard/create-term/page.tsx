"use client";

import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { RotateCcw, Send } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useCreateTerm } from "@/hooks/term.hook";
import { createTermSchema } from "./term.validation";
import { ITerm } from "@/types/term.types";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import TermFormFields from "@/app/(staff-dashboard)/staff/_components/create-term/term-form-fields";

const initialValues = {
    year: "",
    termNo: "",
    academicSession: "1st Term",
    name: "",
    startDate: "",
    endDate: "",
    registrationStart: "",
    registrationEnd: "",
    status: "PLANNED",
    isCurrent: false,
};

function toTermPayload(value: typeof initialValues) {
    return {
        year: String(value.year),
        termNo: String(value.termNo),
        academicSession: value.academicSession,
        name: value.name.trim(),
        startDate: value.startDate,
        endDate: value.endDate || undefined,
        registrationStart: value.registrationStart || undefined,
        registrationEnd: value.registrationEnd || undefined,
        ...(value.status ? { status: value.status } : {}),
        isCurrent: value.isCurrent,
    };
}

export default function CreateTermPage() {
    const { mutateAsync: createTerm, isPending } = useCreateTerm();
    const [confirmOpen, setConfirmOpen] = useState(false);

    const form = useForm({
        defaultValues: initialValues,

        // Validate first, then ask for confirmation.
        onSubmit: async ({ value }) => {
            const result = createTermSchema.safeParse(toTermPayload(value));

            if (!result.success) {
                toast.error(result.error.issues[0]?.message ?? "Please check your input.");
                return;
            }

            setConfirmOpen(true);
        },
    });

    // Runs when the user presses "Confirm" in the dialog.
    const handleConfirm = async () => {
        const result = createTermSchema.safeParse(toTermPayload(form.state.values));

        if (!result.success) {
            toast.error(result.error.issues[0]?.message ?? "Invalid term data.");
            setConfirmOpen(false);
            return;
        }

        try {
            await createTerm(result.data as ITerm);

            toast.success("New term created successfully.");
            setConfirmOpen(false);
            form.reset();
        } catch {
            toast.error("Failed to create term. Please try again.");
        }
    };

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#123B59]">
                    Create Academic Term
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Configure the academic session, term dates, and registration period.
                    Fields marked with <span className="text-[#F58220]">*</span> are required.
                </p>
            </div>

            <form
                className="space-y-6"
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void form.handleSubmit();
                }}
            >
                {/* TermFormFields already renders its own section cards */}
                <TermFormFields form={form} />

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        isDisabled={isPending}
                        onPress={() => form.reset()}
                    >
                        <RotateCcw size={16} />
                        Reset
                    </Button>

                    <Button type="submit" isDisabled={isPending}>
                        <Send size={16} />
                        Review &amp; Submit
                    </Button>
                </div>
            </form>

            <ConfirmSubmitDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                onConfirm={handleConfirm}
                isLoading={isPending}
                title="Create this term?"
                description="The new academic term will be created with the details you entered. You can edit it later."
                confirmText="Create term"
            />
        </div>
    );
}