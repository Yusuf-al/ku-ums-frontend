"use client";

import { Suspense, useState } from "react";
import {
    Ban,
    Bus as BusIcon,
    Check,
    CircleCheck,
    Pencil,
    Plus,
    Power,
    RotateCcw,
    Smartphone,
    TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { DataPagination } from "@/components/shared/customePagination";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { DataFilters } from "@/components/shared/filter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { BusDeviceAction } from "@/api/bus.api";
import {
    useBuses,
    useBusDeviceAction,
    useCreateBus,
    useSetBusActive,
    useUpdateBus,
} from "@/hooks/bus.hook";
import { useQueryFilter } from "@/hooks/queries.hook";
import { getApiError } from "@/lib/profile.utils";
import type { BusDeviceStatus, IBus, ISaveBus } from "@/types/bus.types";

import BusFormDialog from "./bus-form-dialog";

const DEVICE_STYLES: Record<BusDeviceStatus, string> = {
    UNBOUND: "border-border bg-muted text-muted-foreground",
    PENDING_APPROVAL: "border-amber-200 bg-amber-50 text-amber-700",
    APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    REVOKED: "border-red-200 bg-red-50 text-red-700",
};

const DEVICE_LABELS: Record<BusDeviceStatus, string> = {
    UNBOUND: "No phone",
    PENDING_APPROVAL: "Waiting for approval",
    APPROVED: "Approved",
    REVOKED: "Revoked",
};

const DEVICE_OPTIONS = (Object.keys(DEVICE_LABELS) as BusDeviceStatus[]).map((value) => ({
    value,
    label: DEVICE_LABELS[value],
}));

const ACTIVE_OPTIONS = [
    { value: "true", label: "Active" },
    { value: "false", label: "Inactive" },
];

/** Same time zone for everyone, like the rest of the portal */
const formatTime = (value: string | null) =>
    value
        ? new Intl.DateTimeFormat("en-GB", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Dhaka",
          }).format(new Date(value))
        : "—";

type Confirm =
    | { kind: "device"; action: BusDeviceAction; bus: IBus }
    | { kind: "active"; isActive: boolean; bus: IBus };

const CONFIRM_TEXT: Record<BusDeviceAction, { title: string; confirm: string; describe: (bus: IBus) => string }> = {
    approve: {
        title: "Approve this phone?",
        confirm: "Yes, approve",
        describe: (bus) =>
            `"${bus.pendingDeviceName ?? "This phone"}" becomes the only phone that can sign in and share the location of ${bus.busId}. Approve it only if you know who holds it.`,
    },
    revoke: {
        title: "Revoke this phone?",
        confirm: "Yes, revoke",
        describe: (bus) =>
            `${bus.busId} stops sharing its location now and nobody can sign in to it until you reset the phone.`,
    },
    reset: {
        title: "Reset the phone?",
        confirm: "Yes, reset",
        describe: (bus) =>
            `${bus.busId} stops sharing its location and forgets its phone (this also rejects a phone that is waiting). The next phone that signs in with the passkey will wait here for your approval. Use it when the phone is lost or replaced.`,
    },
};

function BusManagement() {
    const { getQuery, updateQueries } = useQueryFilter();
    const { data, isPending, isFetching, error } = useBuses({
        page: Number(getQuery("page")) || 1,
        limit: Number(getQuery("limit")) || 10,
        searchTerm: getQuery("searchTerm") || undefined,
        deviceStatus: getQuery("deviceStatus") || undefined,
        isActive: getQuery("isActive") || undefined,
    });

    const createBus = useCreateBus();
    const updateBus = useUpdateBus();
    const setActive = useSetBusActive();
    const deviceAction = useBusDeviceAction();

    const [form, setForm] = useState<{ bus?: IBus } | null>(null);
    const [confirm, setConfirm] = useState<Confirm | null>(null);

    const pendingCount = data?.pendingCount ?? 0;
    const isSaving = createBus.isPending || updateBus.isPending;

    const handleSave = async (payload: ISaveBus) => {
        try {
            const response = form?.bus
                ? await updateBus.mutateAsync({ id: form.bus.id, payload })
                : await createBus.mutateAsync(payload);
            toast.success(response.message);
            setForm(null);
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    const handleConfirm = async () => {
        if (!confirm) return;
        try {
            const response =
                confirm.kind === "device"
                    ? await deviceAction.mutateAsync({ id: confirm.bus.id, action: confirm.action })
                    : await setActive.mutateAsync({ id: confirm.bus.id, isActive: confirm.isActive });
            toast.success(response.message);
        } catch (error) {
            toast.error(getApiError(error));
        } finally {
            setConfirm(null);
        }
    };

    const columns: Column<IBus>[] = [
        {
            key: "bus",
            label: "Bus",
            render: (bus) => (
                <div className="min-w-0">
                    <p className="font-semibold text-foreground">{bus.busId}</p>
                    <p className="truncate text-xs text-muted-foreground">{bus.registrationNumber}</p>
                </div>
            ),
        },
        {
            key: "route",
            label: "Route",
            render: (bus) => <p className="max-w-64 text-sm text-foreground">{bus.route}</p>,
        },
        {
            key: "people",
            label: "Driver / staff",
            render: (bus) => (
                <div className="space-y-0.5 text-xs">
                    <p>
                        <span className="font-medium text-foreground">{bus.driverOneName}</span>{" "}
                        <span className="text-muted-foreground">{bus.driverOnePhone}</span>
                    </p>
                    {bus.driverTwoName && (
                        <p>
                            <span className="font-medium text-foreground">{bus.driverTwoName}</span>{" "}
                            <span className="text-muted-foreground">{bus.driverTwoPhone}</span>
                        </p>
                    )}
                    <p className="text-muted-foreground">
                        Staff: {bus.staffOneName} {bus.staffOnePhone}
                        {bus.staffTwoName && `, ${bus.staffTwoName} ${bus.staffTwoPhone}`}
                    </p>
                </div>
            ),
        },
        {
            key: "device",
            label: "Phone",
            render: (bus) => (
                <div className="space-y-1">
                    <Badge variant="outline" className={DEVICE_STYLES[bus.deviceStatus]}>
                        {DEVICE_LABELS[bus.deviceStatus]}
                    </Badge>
                    {bus.deviceStatus === "PENDING_APPROVAL" && (
                        <p className="text-xs text-muted-foreground">
                            {bus.pendingDeviceName ?? "Unknown phone"}, asked {formatTime(bus.pendingRequestedAt)}
                            <span className="block break-all font-mono text-[10px]">{bus.pendingDeviceId}</span>
                        </p>
                    )}
                    {bus.deviceStatus === "APPROVED" && (
                        <p className="text-xs text-muted-foreground">
                            Since {formatTime(bus.deviceApprovedAt)}
                            <span className="block break-all font-mono text-[10px]">{bus.deviceUniqueId}</span>
                        </p>
                    )}
                    {bus.isLocked && (
                        <p className="flex items-center gap-1 text-xs text-destructive">
                            <TriangleAlert className="size-3" />
                            Sign-in locked until {formatTime(bus.lockedUntil)}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: "live",
            label: "Live",
            render: (bus) =>
                bus.isTrackingActive ? (
                    <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                        Sharing
                    </Badge>
                ) : (
                    <span className="text-xs text-muted-foreground">
                        Not sharing
                        {bus.lastUpdatedAt && <span className="block">Last: {formatTime(bus.lastUpdatedAt)}</span>}
                    </span>
                ),
        },
        {
            key: "status",
            label: "Status",
            render: (bus) => (
                <Badge
                    variant="outline"
                    className={
                        bus.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-border bg-muted text-muted-foreground"
                    }
                >
                    {bus.isActive ? "Active" : "Inactive"}
                </Badge>
            ),
        },
        {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (bus) => (
                <div className="flex flex-wrap justify-end gap-2">
                    {bus.deviceStatus === "PENDING_APPROVAL" && (
                        <Button
                            size="xs"
                            onClick={() => setConfirm({ kind: "device", action: "approve", bus })}
                        >
                            <Check />
                            Approve
                        </Button>
                    )}
                    {bus.deviceStatus === "APPROVED" && (
                        <Button
                            size="xs"
                            variant="danger"
                            onClick={() => setConfirm({ kind: "device", action: "revoke", bus })}
                        >
                            <Ban />
                            Revoke
                        </Button>
                    )}
                    {bus.deviceStatus !== "UNBOUND" && (
                        <Button
                            size="xs"
                            variant="outline"
                            onClick={() => setConfirm({ kind: "device", action: "reset", bus })}
                        >
                            <RotateCcw />
                            {bus.deviceStatus === "PENDING_APPROVAL" ? "Reject" : "Reset"}
                        </Button>
                    )}
                    <Button size="xs" variant="outline" onClick={() => setForm({ bus })}>
                        <Pencil />
                        Edit
                    </Button>
                    <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => setConfirm({ kind: "active", isActive: !bus.isActive, bus })}
                    >
                        <Power />
                        {bus.isActive ? "Deactivate" : "Activate"}
                    </Button>
                </div>
            ),
        },
    ];

    const waiting = data?.data.filter((bus) => bus.deviceStatus === "PENDING_APPROVAL").length ?? 0;
    const stats = [
        {
            label: "Buses on this page",
            value: data?.data.length ?? 0,
            color: "bg-secondary text-primary",
            icon: BusIcon,
        },
        {
            label: "Sharing location now",
            value: data?.data.filter((bus) => bus.isTrackingActive).length ?? 0,
            color: "bg-emerald-50 text-emerald-700",
            icon: CircleCheck,
        },
        {
            label: "Phones waiting (all buses)",
            value: pendingCount,
            color: "bg-amber-50 text-amber-700",
            icon: Smartphone,
        },
    ];

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Bus Tracking</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Buses, their drivers and staff, and the one phone allowed to share each bus&apos;s location.
                    </p>
                </div>
                <Button onClick={() => setForm({})}>
                    <Plus />
                    Add bus
                </Button>
            </div>

            {pendingCount > 0 && (
                <div
                    role="status"
                    className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between"
                >
                    <p className="text-sm font-medium">
                        {pendingCount === 1
                            ? "1 phone is waiting for your approval."
                            : `${pendingCount} phones are waiting for your approval.`}
                        {waiting === 0 && " Show them with the filter."}
                    </p>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateQueries({ deviceStatus: "PENDING_APPROVAL", page: null })}
                    >
                        Show requests
                    </Button>
                </div>
            )}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Bus summary">
                {stats.map(({ label, value, color, icon: Icon }) => (
                    <Card key={label} className="gap-0 py-0">
                        <CardContent className="flex items-center justify-between p-5">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                                <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                                    {data ? value : "—"}
                                </p>
                            </div>
                            <div className={`hidden rounded-xl p-3 sm:block ${color}`}>
                                <Icon size={21} />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </section>

            <DataFilters
                filters={[
                    {
                        type: "search",
                        key: "searchTerm",
                        label: "Search",
                        placeholder: "Search by Bus ID, registration, route, driver...",
                        className: "w-full sm:w-80",
                    },
                    {
                        type: "select",
                        key: "deviceStatus",
                        label: "Phone",
                        allLabel: "All phones",
                        options: DEVICE_OPTIONS,
                        className: "w-full sm:w-[210px]",
                    },
                    {
                        type: "select",
                        key: "isActive",
                        label: "Status",
                        allLabel: "Active and inactive",
                        options: ACTIVE_OPTIONS,
                        className: "w-full sm:w-[190px]",
                    },
                ]}
            />

            <DataTable
                data={data?.data ?? []}
                columns={columns}
                rowKey="id"
                isLoading={isPending}
                minWidth={1250}
                caption="University buses"
                emptyMessage={error ? getApiError(error) : "No buses found"}
            />

            <DataPagination
                totalItems={data?.meta.total ?? 0}
                itemLabel="buses"
                isLoading={isFetching}
                syncUrl
            />

            {form && (
                <BusFormDialog
                    bus={form.bus}
                    isPending={isSaving}
                    onSubmit={handleSave}
                    onClose={() => setForm(null)}
                />
            )}

            {confirm && (
                <ConfirmSubmitDialog
                    open
                    onOpenChange={() => setConfirm(null)}
                    title={
                        confirm.kind === "device"
                            ? CONFIRM_TEXT[confirm.action].title
                            : confirm.isActive
                              ? "Activate this bus?"
                              : "Deactivate this bus?"
                    }
                    description={
                        confirm.kind === "device"
                            ? CONFIRM_TEXT[confirm.action].describe(confirm.bus)
                            : confirm.isActive
                              ? `${confirm.bus.busId} can be tracked again.`
                              : `${confirm.bus.busId} stops sharing its location and disappears from the students' and teachers' list. Its phone binding is kept.`
                    }
                    confirmText={confirm.kind === "device" ? CONFIRM_TEXT[confirm.action].confirm : "Yes, continue"}
                    isLoading={deviceAction.isPending || setActive.isPending}
                    onConfirm={handleConfirm}
                />
            )}
        </main>
    );
}

export function BusManagementPage() {
    // The filters live in the URL
    return (
        <Suspense>
            <BusManagement />
        </Suspense>
    );
}
