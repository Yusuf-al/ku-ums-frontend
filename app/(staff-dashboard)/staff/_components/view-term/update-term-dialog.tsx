
"use client";

import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { updateTermApi } from "@/api/term.api";
import { ITerm, IUpdateTermPayload, TermStatus } from "@/types/term.types";
import { useRouter } from "next/navigation";

interface UpdateTermDialogProps {
    term: ITerm;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdated: (term: ITerm) => void;
}

const statuses: TermStatus[] = [
    "PLANNED",
    "REGISTRATION_OPEN",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
];

function toDateInput(value: string | null | undefined) {
    if (!value) return "";
    return value.slice(0, 10);
}

export default function UpdateTermDialog({
    term,
    open,
    onOpenChange,
    onUpdated,
}: UpdateTermDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter()

    const [values, setValues] = useState<IUpdateTermPayload>({
        startDate: toDateInput(term.startDate as string),
        endDate: toDateInput(term.endDate as string),
        registrationStart: toDateInput(term.registrationStart as string),
        registrationEnd: toDateInput(term.registrationEnd as string),
        status: term.status as TermStatus,
        isCurrent: term.isCurrent as boolean,
    });

    useEffect(() => {
        setValues({
            startDate: toDateInput(term.startDate as string),
            endDate: toDateInput(term.endDate as string),
            registrationStart: toDateInput(term.registrationStart as string),
            registrationEnd: toDateInput(term.registrationEnd as string),
            status: term.status as TermStatus,
            isCurrent: term.isCurrent as boolean,
        });
    }, [term, open]);

    if (!open) return null;

    const updateField = <K extends keyof IUpdateTermPayload>(
        key: K,
        value: IUpdateTermPayload[K],
    ) => {
        setValues((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (
            values.endDate &&
            values.endDate < values.startDate
        ) {
            toast.error("End date cannot be before the start date.");
            return;
        }

        if (
            values.registrationStart &&
            values.registrationEnd &&
            values.registrationEnd < values.registrationStart
        ) {
            toast.error(
                "Registration end date cannot be before its start date.",
            );
            return;
        }

        if (
            values.registrationStart &&
            values.registrationStart < values.startDate
        ) {
            toast.error(
                "Registration should not start before the term start date.",
            );
            return;
        }

        if (
            values.registrationEnd &&
            values.endDate &&
            values.registrationEnd > values.endDate
        ) {
            toast.error(
                "Registration end date cannot be after the term end date.",
            );
            return;
        }

        setIsLoading(true);

        try {
            const payload: IUpdateTermPayload = {
                startDate: new Date(
                    `${values.startDate}T00:00:00.000Z`,
                ).toISOString(),
                endDate: values.endDate
                    ? new Date(
                        `${values.endDate}T00:00:00.000Z`,
                    ).toISOString()
                    : undefined,
                registrationStart: values.registrationStart
                    ? new Date(
                        `${values.registrationStart}T00:00:00.000Z`,
                    ).toISOString()
                    : undefined,
                registrationEnd: values.registrationEnd
                    ? new Date(
                        `${values.registrationEnd}T00:00:00.000Z`,
                    ).toISOString()
                    : undefined,
                status: values.status,
                isCurrent: values.isCurrent,
            };

            await updateTermApi(term.id, payload);

            onUpdated({
                ...term,
                ...payload,
                endDate: payload.endDate ?? null,
                registrationStart:
                    payload.registrationStart ?? null,
                registrationEnd:
                    payload.registrationEnd ?? null,
            });

            toast.success("Term updated successfully.");
            onOpenChange(false);
            router.refresh()
        } catch {
            toast.error("Failed to update term. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !isLoading
                ) {
                    onOpenChange(false);
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="update-term-title"
                className="my-auto w-full max-w-xl rounded-xl border bg-background p-6 text-foreground shadow-2xl"
            >
                <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                        <h2
                            id="update-term-title"
                            className="text-xl font-semibold"
                        >
                            Update Term
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {term.name} · {term.academicSession}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Close dialog"
                        disabled={isLoading}
                        onClick={() => onOpenChange(false)}
                        className="rounded-md p-2 hover:bg-muted disabled:opacity-50"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <DateField
                            label="Term Start Date"
                            value={values.startDate}
                            required
                            onChange={(value) =>
                                updateField("startDate", value)
                            }
                        />

                        <DateField
                            label="Term End Date"
                            value={values.endDate ?? ""}
                            onChange={(value) =>
                                updateField("endDate", value)
                            }
                        />

                        <DateField
                            label="Registration Start"
                            value={values.registrationStart ?? ""}
                            onChange={(value) =>
                                updateField("registrationStart", value)
                            }
                        />

                        <DateField
                            label="Registration End"
                            value={values.registrationEnd ?? ""}
                            onChange={(value) =>
                                updateField("registrationEnd", value)
                            }
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="term-status"
                            className="mb-2 block text-sm font-medium"
                        >
                            Term Status
                        </label>

                        <select
                            id="term-status"
                            value={values.status}
                            onChange={(event) =>
                                updateField(
                                    "status",
                                    event.target.value as TermStatus,
                                )
                            }
                            className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                        >
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status.replaceAll("_", " ")}
                                </option>
                            ))}
                        </select>
                    </div>

                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
                        <input
                            type="checkbox"
                            checked={values.isCurrent}
                            onChange={(event) =>
                                updateField(
                                    "isCurrent",
                                    event.target.checked,
                                )
                            }
                            className="size-4 accent-primary"
                        />
                        <span>
                            <span className="block text-sm font-medium">
                                Set as current term
                            </span>
                            <span className="block text-xs text-muted-foreground">
                                The backend should ensure only one term
                                is current at a time.
                            </span>
                        </span>
                    </label>

                    <div className="flex justify-end gap-3 border-t pt-4">
                        <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => onOpenChange(false)}
                            className="rounded-md border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                        >
                            {isLoading && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            {isLoading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function DateField({
    label,
    value,
    onChange,
    required = false,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    required?: boolean;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium">
                {label}
                {required && <span className="text-red-500"> *</span>}
            </label>

            <input
                type="date"
                required={required}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
        </div>
    );
}
