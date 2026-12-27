"use client";

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    FIELD_RULES,
    formatFieldValue,
    getChangedValues,
    getFieldError,
} from "@/lib/profile.utils";
import type { ProfileField, ProfileValues } from "@/types/profile.types";

const REASON_MIN = 5;
const controlClass =
    "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25";

interface Props {
    title: string;
    description: string;
    submitText: string;
    fields: ProfileField[];
    /** What the profile holds now */
    current: ProfileValues;
    /** What the form starts with. Default: `current` */
    initial?: ProfileValues;
    options?: Partial<Record<ProfileField, { value: string; label: string }[]>>;
    /** Shows the current value under a field that differs from it */
    showCurrent?: boolean;
    withReason?: boolean;
    isPending: boolean;
    /** Gets only the fields that differ from `current` */
    onSubmit: (changes: ProfileValues, reason: string) => void;
    onClose: () => void;
    children?: ReactNode;
}

/** The one profile form: change requests, staff edits and staff's own profile */
export default function ProfileFormDialog({
    title,
    description,
    submitText,
    fields,
    current,
    initial = current,
    options,
    showCurrent = false,
    withReason = false,
    isPending,
    onSubmit,
    onClose,
    children,
}: Props) {
    const [values, setValues] = useState<ProfileValues>(initial);
    const [reason, setReason] = useState("");
    const [touched, setTouched] = useState<Partial<Record<ProfileField, boolean>>>({});

    const changes = getChangedValues(values, current);
    // An old value that breaks a newer rule must not block the other fields
    const errors = Object.fromEntries(
        fields
            .filter((field) => changes[field] !== undefined)
            .map((field) => [field, getFieldError(field, values[field] ?? "")]),
    ) as Partial<Record<ProfileField, string | null>>;

    const canSubmit =
        !isPending &&
        Object.keys(changes).length > 0 &&
        !Object.values(errors).some(Boolean) &&
        (!withReason || reason.trim().length >= REASON_MIN);

    return (
        <Dialog
            isOpen
            isDismissable={false}
            isKeyboardDismissDisabled={isPending}
            onOpenChange={(open) => {
                if (!open && !isPending) onClose();
            }}
            className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl"
        >
            <DialogHeader className="pr-10">
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </DialogHeader>

            {children}

            <form
                id="profile-form"
                noValidate
                className="grid gap-4 sm:grid-cols-2"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (canSubmit) onSubmit(changes, reason.trim());
                }}
            >
                {fields.map((field) => {
                    const { label, max, min, type = "text", wide } = FIELD_RULES[field];
                    const error = touched[field] ? errors[field] : null;
                    const isChanged = changes[field] !== undefined;
                    const id = `profile-${field}`;
                    const set = (value: string) =>
                        setValues((previous) => ({ ...previous, [field]: value }));
                    const control = {
                        id,
                        value: values[field] ?? "",
                        onBlur: () => setTouched((previous) => ({ ...previous, [field]: true })),
                        "aria-invalid": !!error || undefined,
                        "aria-describedby": `${id}-hint`,
                    };

                    return (
                        <div key={field} className={wide ? "sm:col-span-2" : undefined}>
                            <label htmlFor={id} className="mb-1.5 flex items-center gap-2 text-sm font-medium">
                                {label}
                                {!min && <span className="font-normal text-muted-foreground">(optional)</span>}
                                {isChanged && (
                                    <span className="ml-auto text-xs font-semibold text-primary">Changed</span>
                                )}
                            </label>

                            {type === "select" ? (
                                <select
                                    {...control}
                                    onChange={(event) => set(event.target.value)}
                                    className={controlClass}
                                >
                                    {options?.[field]?.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <Input
                                    {...control}
                                    type={type}
                                    maxLength={max}
                                    onChange={(event) => set(event.target.value)}
                                />
                            )}

                            <p
                                id={`${id}-hint`}
                                className={`mt-1 text-xs empty:hidden ${error ? "text-destructive" : "text-muted-foreground"}`}
                            >
                                {error ??
                                    (showCurrent && isChanged
                                        ? `Now: ${formatFieldValue(field, current[field] || null)}`
                                        : isChanged && field === "email"
                                            ? "The new address has to be verified again."
                                            : null)}
                            </p>
                        </div>
                    );
                })}

                {withReason && (
                    <div className="sm:col-span-2">
                        <label htmlFor="profile-reason" className="mb-1.5 block text-sm font-medium">
                            Why does this have to change?
                        </label>
                        <Textarea
                            id="profile-reason"
                            value={reason}
                            maxLength={500}
                            onChange={(event) => setReason(event.target.value)}
                            placeholder="For example: I have a new phone number"
                        />
                    </div>
                )}
            </form>

            <DialogFooter>
                <Button variant="outline" isDisabled={isPending} onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit" form="profile-form" isDisabled={!canSubmit}>
                    {isPending && <Loader2 className="animate-spin" />}
                    {submitText}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}
