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
import type { IBus, ISaveBus } from "@/types/bus.types";

type Values = Record<keyof ISaveBus, string>;

interface Props {
    /** Left out when creating */
    bus?: IBus;
    isPending: boolean;
    onSubmit: (payload: ISaveBus) => void;
    onClose: () => void;
}

const labelClass = "mb-1.5 block text-sm font-medium";
const optional = <span className="font-normal text-muted-foreground"> (optional)</span>;
const PHONE_PATTERN = "\\+?[0-9][0-9\\s\\-]{5,18}";

/** Create and edit form of a bus. The passkey is only required when creating */
export default function BusFormDialog({ bus, isPending, onSubmit, onClose }: Props) {
    const isEdit = !!bus;
    const [values, setValues] = useState<Values>({
        busId: bus?.busId ?? "",
        registrationNumber: bus?.registrationNumber ?? "",
        route: bus?.route ?? "",
        driverOneName: bus?.driverOneName ?? "",
        driverOnePhone: bus?.driverOnePhone ?? "",
        driverTwoName: bus?.driverTwoName ?? "",
        driverTwoPhone: bus?.driverTwoPhone ?? "",
        staffOneName: bus?.staffOneName ?? "",
        staffOnePhone: bus?.staffOnePhone ?? "",
        staffTwoName: bus?.staffTwoName ?? "",
        staffTwoPhone: bus?.staffTwoPhone ?? "",
        passkey: "",
    });

    const control = (key: keyof Values) => ({
        id: `bus-${key}`,
        value: values[key],
        onChange: (event: { target: { value: string } }) =>
            setValues((previous) => ({ ...previous, [key]: event.target.value })),
    });

    // A second driver / staff member needs the name and the phone, or neither
    const driverTwoHalf = !!values.driverTwoName.trim() !== !!values.driverTwoPhone.trim();
    const staffTwoHalf = !!values.staffTwoName.trim() !== !!values.staffTwoPhone.trim();

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (isPending || driverTwoHalf || staffTwoHalf) return;

        const orNull = (value: string) => value.trim() || null;
        onSubmit({
            busId: values.busId.trim().toUpperCase(),
            registrationNumber: values.registrationNumber.trim(),
            route: values.route.trim(),
            driverOneName: values.driverOneName.trim(),
            driverOnePhone: values.driverOnePhone.trim(),
            driverTwoName: orNull(values.driverTwoName),
            driverTwoPhone: orNull(values.driverTwoPhone),
            staffOneName: values.staffOneName.trim(),
            staffOnePhone: values.staffOnePhone.trim(),
            staffTwoName: orNull(values.staffTwoName),
            staffTwoPhone: orNull(values.staffTwoPhone),
            passkey: values.passkey,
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
            className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl"
        >
            <DialogHeader className="pr-10">
                <DialogTitle>{isEdit ? `Edit ${bus.busId}` : "Add a bus"}</DialogTitle>
                <DialogDescription>
                    {isEdit
                        ? "A new passkey also lifts a sign-in lock. The approved phone stays the same."
                        : "The bus staff sign in with the Bus ID (or the registration number) and the passkey. The first phone that signs in waits here for your approval."}
                </DialogDescription>
            </DialogHeader>

            <form id="bus-form" className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="bus-busId" className={labelClass}>Bus ID</label>
                    <Input
                        {...control("busId")}
                        required
                        minLength={2}
                        maxLength={30}
                        placeholder="BUS-01"
                        pattern="[A-Za-z0-9][A-Za-z0-9_\-]{1,29}"
                        title="Letters, digits, - and _ (2 to 30 characters)"
                    />
                </div>
                <div>
                    <label htmlFor="bus-registrationNumber" className={labelClass}>Registration number</label>
                    <Input {...control("registrationNumber")} required minLength={3} maxLength={40} />
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="bus-route" className={labelClass}>Route</label>
                    <Input
                        {...control("route")}
                        required
                        minLength={3}
                        maxLength={300}
                        placeholder="Campus - Daulatpur - Sonadanga - Campus"
                    />
                </div>

                <div>
                    <label htmlFor="bus-driverOneName" className={labelClass}>Driver name</label>
                    <Input {...control("driverOneName")} required minLength={2} maxLength={100} />
                </div>
                <div>
                    <label htmlFor="bus-driverOnePhone" className={labelClass}>Driver phone</label>
                    <Input {...control("driverOnePhone")} type="tel" required pattern={PHONE_PATTERN} maxLength={20} />
                </div>
                <div>
                    <label htmlFor="bus-driverTwoName" className={labelClass}>Second driver name{optional}</label>
                    <Input {...control("driverTwoName")} maxLength={100} aria-invalid={driverTwoHalf} />
                </div>
                <div>
                    <label htmlFor="bus-driverTwoPhone" className={labelClass}>Second driver phone{optional}</label>
                    <Input
                        {...control("driverTwoPhone")}
                        type="tel"
                        pattern={PHONE_PATTERN}
                        maxLength={20}
                        aria-invalid={driverTwoHalf}
                    />
                </div>
                {driverTwoHalf && (
                    <p role="alert" className="text-xs text-destructive sm:col-span-2">
                        Enter both the name and the phone of the second driver, or neither.
                    </p>
                )}

                <div>
                    <label htmlFor="bus-staffOneName" className={labelClass}>Staff name</label>
                    <Input {...control("staffOneName")} required minLength={2} maxLength={100} />
                </div>
                <div>
                    <label htmlFor="bus-staffOnePhone" className={labelClass}>Staff phone</label>
                    <Input {...control("staffOnePhone")} type="tel" required pattern={PHONE_PATTERN} maxLength={20} />
                </div>
                <div>
                    <label htmlFor="bus-staffTwoName" className={labelClass}>Second staff name{optional}</label>
                    <Input {...control("staffTwoName")} maxLength={100} aria-invalid={staffTwoHalf} />
                </div>
                <div>
                    <label htmlFor="bus-staffTwoPhone" className={labelClass}>Second staff phone{optional}</label>
                    <Input
                        {...control("staffTwoPhone")}
                        type="tel"
                        pattern={PHONE_PATTERN}
                        maxLength={20}
                        aria-invalid={staffTwoHalf}
                    />
                </div>
                {staffTwoHalf && (
                    <p role="alert" className="text-xs text-destructive sm:col-span-2">
                        Enter both the name and the phone of the second staff member, or neither.
                    </p>
                )}

                <div className="sm:col-span-2">
                    <label htmlFor="bus-passkey" className={labelClass}>
                        Passkey{isEdit && <span className="font-normal text-muted-foreground"> (leave empty to keep the current one)</span>}
                    </label>
                    <Input
                        {...control("passkey")}
                        required={!isEdit}
                        minLength={4}
                        maxLength={32}
                        autoComplete="off"
                        aria-describedby="bus-passkey-hint"
                    />
                    <p id="bus-passkey-hint" className="mt-1 text-xs text-muted-foreground">
                        4 to 32 characters. It is stored hashed and cannot be shown again, so tell it to the bus staff now.
                        Five wrong tries lock the sign-in for 15 minutes.
                    </p>
                </div>
            </form>

            <DialogFooter>
                <Button variant="outline" isDisabled={isPending} onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit" form="bus-form" isDisabled={isPending || driverTwoHalf || staffTwoHalf}>
                    {isPending && <Loader2 className="animate-spin" />}
                    {isEdit ? "Save changes" : "Add bus"}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}
