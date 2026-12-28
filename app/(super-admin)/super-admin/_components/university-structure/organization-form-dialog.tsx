"use client";

import { useState, type FormEvent } from "react";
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
import type { IOrganizationPayload } from "@/types/organization.types";

type Values = Record<keyof IOrganizationPayload, string>;

interface Props {
    title: string;
    description: string;
    submitText: string;
    /** Left out when creating */
    current?: IOrganizationPayload;
    codeHint?: string;
    /** Schools have an office location, disciplines don't */
    withLocation?: boolean;
    isPending: boolean;
    onSubmit: (payload: IOrganizationPayload) => void;
    onClose: () => void;
}

const labelClass = "mb-1.5 block text-sm font-medium";
const optional = <span className="font-normal text-muted-foreground"> (optional)</span>;

/** Create and edit form of a school or a discipline: both have the same fields */
export default function OrganizationFormDialog({
    title,
    description,
    submitText,
    current,
    codeHint,
    withLocation = false,
    isPending,
    onSubmit,
    onClose,
}: Props) {
    const [values, setValues] = useState<Values>({
        name: current?.name ?? "",
        code: current?.code ?? "",
        email: current?.email ?? "",
        phone: current?.phone ?? "",
        location: current?.location ?? "",
        description: current?.description ?? "",
    });

    const control = (key: keyof Values) => ({
        id: `organization-${key}`,
        value: values[key],
        onChange: (event: { target: { value: string } }) =>
            setValues((previous) => ({ ...previous, [key]: event.target.value })),
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (isPending) return;

        onSubmit({
            name: values.name.trim(),
            code: values.code.trim(),
            email: values.email.trim() || null,
            phone: values.phone.trim() || null,
            ...(withLocation && { location: values.location.trim() || null }),
            description: values.description.trim() || null,
        });
    };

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

            <form id="organization-form" className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
                <div className="sm:col-span-2">
                    <label htmlFor="organization-name" className={labelClass}>Name</label>
                    <Input {...control("name")} required minLength={2} maxLength={150} />
                </div>
                <div>
                    <label htmlFor="organization-code" className={labelClass}>Code</label>
                    <Input
                        {...control("code")}
                        required
                        minLength={2}
                        maxLength={30}
                        aria-describedby={codeHint && "organization-code-hint"}
                    />
                    {codeHint && (
                        <p id="organization-code-hint" className="mt-1 text-xs text-muted-foreground">
                            {codeHint}
                        </p>
                    )}
                </div>
                <div>
                    <label htmlFor="organization-phone" className={labelClass}>Phone{optional}</label>
                    <Input {...control("phone")} type="tel" maxLength={30} />
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="organization-email" className={labelClass}>Email{optional}</label>
                    <Input {...control("email")} type="email" maxLength={255} />
                </div>
                {withLocation && (
                    <div className="sm:col-span-2">
                        <label htmlFor="organization-location" className={labelClass}>Location{optional}</label>
                        <Input {...control("location")} maxLength={255} />
                    </div>
                )}
                <div className="sm:col-span-2">
                    <label htmlFor="organization-description" className={labelClass}>Description{optional}</label>
                    <Textarea {...control("description")} />
                </div>
            </form>

            <DialogFooter>
                <Button variant="outline" isDisabled={isPending} onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit" form="organization-form" isDisabled={isPending}>
                    {isPending && <Loader2 className="animate-spin" />}
                    {submitText}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}
