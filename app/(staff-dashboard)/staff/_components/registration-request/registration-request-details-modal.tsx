
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    X,
    BookOpen,
    GraduationCap,
    UserRound,
    Loader2,
    ClipboardCheck,
    ReceiptText,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { useRegistrationStatusUpdate } from "@/hooks/term.hook";
import {
    IRegistrationRequest,
    TermRegistrationStatus,
} from "@/types/term.types";
import { formatStatus } from "@/lib/formatStatus";

import RegistrationPayment from "./registration-payment";

interface RegistrationDetailsModalProps {
    open: boolean;
    onClose: () => void;
    request: IRegistrationRequest | null;
}

const registrationStatuses: TermRegistrationStatus[] = [
    "APPROVED",
    "CANCELLED",
    "DRAFT",
    "PENDING",
    "REJECTED",
];

const getStatusStyle = (status: string) => {
    switch (status) {
        case "APPROVED":
            return "bg-green-100 text-green-700 border-green-200";
        case "REJECTED":
            return "bg-red-100 text-red-700 border-red-200";
        case "CANCELLED":
            return "bg-muted text-foreground border-border";
        case "PENDING":
            return "bg-yellow-100 text-yellow-700 border-yellow-200";
        case "DRAFT":
            return "bg-secondary text-primary border-primary/30";
        default:
            return "bg-muted text-foreground";
    }
};

export function RegistrationDetailsModal({
    open,
    onClose,
    request,
}: RegistrationDetailsModalProps) {
    const [selectedStatus, setSelectedStatus] =
        useState<TermRegistrationStatus>("PENDING");

    const { mutate, isPending } = useRegistrationStatusUpdate();

    useEffect(() => {
        if (request) {
            setSelectedStatus(request.status);
        }
    }, [request]);

    const totalCredit = useMemo(() => {
        if (!request?.courses?.length) return 0;

        return request.courses.reduce((total, item) => {
            return total + Number(item.offeredCourse.course.credit || 0);
        }, 0);
    }, [request]);

    if (!open || !request) return null;

    const handleUpdateStatus = () => {
        if (selectedStatus === request.status) {
            toast.info("No status changes have been made.");
            return;
        }

        mutate(
            {
                registrationId: request.id,
                payload: {
                    status: selectedStatus,
                },
            },
            {
                onSuccess: () => {
                    toast.success(
                        `Registration status updated to ${selectedStatus}`
                    );
                    onClose();
                },
                onError: (error) => {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : "Failed to update registration status."
                    );
                },
            }
        );
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !isPending) {
                    onClose();
                }
            }}
        >
            <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-card shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b bg-primary px-5 py-4 text-white sm:px-7">
                    <div>
                        <h2 className="text-lg font-bold sm:text-xl">
                            Registration Details
                        </h2>
                        <p className="mt-1 text-xs text-white/75">
                            Review student registration information
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isPending}
                        className="rounded-full p-2 transition hover:bg-white/15 disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
                    {/* Student Information */}
                    <section className="space-y-3">
                        <SectionHeading
                            icon={<UserRound className="h-5 w-5" />}
                            title="Student Information"
                        />

                        <div className="grid gap-4 rounded-xl bg-muted/50 p-4 sm:grid-cols-2">
                            <InfoItem
                                label="Student Name"
                                value={request.student.user.name}
                            />

                            <InfoItem
                                label="Student ID"
                                value={request.student.studentId}
                            />

                            <InfoItem
                                label="Discipline"
                                value={request.student.discipline.name}
                            />

                            <InfoItem
                                label="Discipline Code"
                                value={request.student.discipline.code}
                            />
                        </div>
                    </section>

                    <Separator />

                    {/* Academic Information */}
                    <section className="space-y-3">
                        <SectionHeading
                            icon={<GraduationCap className="h-5 w-5" />}
                            title="Academic Information"
                        />

                        <div className="grid gap-4 rounded-xl bg-muted/50 p-4 sm:grid-cols-2">
                            <InfoItem
                                label="Academic Session"
                                value={request.academicTerm.academicSession}
                            />

                            <InfoItem
                                label="Academic Year"
                                value={request.academicYear}
                            />

                            <InfoItem
                                label="Academic Term"
                                value={request.academicRegTerm}
                            />

                            <InfoItem
                                label="Term Number"
                                value={request.academicTerm.termNo}
                            />

                            <InfoItem
                                label="Registered At"
                                value={
                                    request.registeredAt
                                        ? new Date(request.registeredAt).toLocaleString()
                                        : "Not registered yet"
                                }
                            />
                        </div>
                    </section>

                    <Separator />

                    {/* Registered Courses */}
                    <section className="space-y-4">
                        <SectionHeading
                            icon={<BookOpen className="h-5 w-5" />}
                            title="Registered Courses"
                        />

                        <div className="overflow-hidden rounded-lg border">
                            {/* Table Header */}
                            <div className="grid grid-cols-[1fr_90px] gap-4 bg-muted/50 px-4 py-3 text-xs font-semibold text-muted-foreground">
                                <span>Course Information</span>
                                <span className="text-right">Credit</span>
                            </div>

                            {/* Course List */}
                            <div className="divide-y">
                                {request.courses.length > 0 ? (
                                    request.courses.map((item, index) => {
                                        const course = item.offeredCourse.course;

                                        return (
                                            <div
                                                key={`${course.courseCode} -${index}`}
                                                className="grid grid-cols-[1fr_90px] items-center gap-4 px-4 py-4"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-foreground">
                                                        {course.courseCode}
                                                    </p>

                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        {course.title}
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-base font-semibold text-foreground">
                                                        {Number(course.credit || 0).toFixed(1)}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Credit
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                                        No courses registered.
                                    </div>
                                )}
                            </div>

                            {/* Total Credit */}
                            <div className="flex items-center justify-between border-t bg-[#F0F9FD] dark:bg-secondary px-4 py-4">
                                <div>
                                    <p className="text-sm font-bold text-foreground">
                                        Total Registered Credit
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {request.courses.length} registered course(s)
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="text-2xl font-bold text-primary">
                                        {totalCredit.toFixed(1)}
                                    </p>
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Total Credits
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <Separator />

                    {/* Payment: missing while the payment module is off */}
                    {request.payment !== undefined && (
                        <>
                            <section className="space-y-4">
                                <SectionHeading
                                    icon={<ReceiptText className="h-5 w-5" />}
                                    title="Payment"
                                />
                                <RegistrationPayment payment={request.payment} />
                            </section>

                            <Separator />
                        </>
                    )}

                    {/* Registration Status */}
                    <section className="space-y-4">
                        <SectionHeading
                            icon={<ClipboardCheck className="h-5 w-5" />}
                            title="Registration Status"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                                Current status:
                            </span>

                            <Badge
                                variant="outline"
                                className={getStatusStyle(request.status)}
                            >
                                {formatStatus(request.status)}
                            </Badge>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">
                                Change Status
                            </label>

                            <select
                                value={selectedStatus}
                                onChange={(e) =>
                                    setSelectedStatus(
                                        e.target.value as TermRegistrationStatus
                                    )
                                }
                                disabled={isPending}
                                className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {registrationStatuses.map((status) => (
                                    <option key={status} value={status}>
                                        {formatStatus(status)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t bg-muted/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        isDisabled={isPending}
                    >
                        Close
                    </Button>

                    <Button
                        onClick={handleUpdateStatus}
                        isDisabled={
                            isPending || selectedStatus === request.status
                        }
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="animate-spin" />
                                Updating...
                            </>
                        ) : (
                            "Update status"
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}

function SectionHeading({
    icon,
    title,
}: {
    icon: React.ReactNode;
    title: string;
}) {
    return (
        <div className="flex items-center gap-2 text-secondary-foreground">
            {icon}
            <h3 className="font-semibold">{title}</h3>
        </div>
    );
}

function InfoItem({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
                {label}
            </p>

            <p className="break-words text-sm font-semibold text-foreground">
                {value}
            </p>
        </div>
    );
}
