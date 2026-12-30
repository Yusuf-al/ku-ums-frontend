"use client";

import {
    CalendarDays,
    CheckCircle2,
    GraduationCap,
    Mail,
    Phone,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { StudentProfile } from "./student-profile.types";
import { formatStatus } from "@/lib/formatStatus";

interface Props {
    student: StudentProfile;
}

function formatDate(date: string) {
    if (!date) return "Not provided";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Not provided";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(parsed);
}

export default function StudentProfileHeader({ student }: Props) {
    const status = student.status?.toUpperCase() ?? "UNKNOWN";
    const isActive = status === "ACTIVE";
    const isBlocked = status === "BLOCKED";

    return (
        <Card className="gap-0 py-0">
            <div className="h-28 bg-hero sm:h-36" />

            <div className="px-5 pb-6 sm:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                        <div className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 border-card bg-secondary shadow-md sm:h-28 sm:w-28">
                            {student.user.profileImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={student.user.profileImage}
                                    alt={`${student.user.name}'s profile`}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <UserRound className="h-12 w-12 text-primary" />
                            )}
                        </div>

                        <div className="min-w-0 pt-4">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                {student.user.name}
                            </h1>

                            <p className="mt-1 font-mono text-sm font-medium text-muted-foreground">
                                UID: {student.studentId}
                            </p>

                            <Badge
                                variant="outline"
                                className={`mt-2 rounded-full ${isActive
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : isBlocked
                                        ? "border-rose-200 bg-rose-50 text-rose-700"
                                        : "border-border bg-muted text-muted-foreground"
                                    }`}
                            >
                                <span
                                    className={`mr-1.5 h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : isBlocked ? "bg-rose-500" : "bg-slate-400"
                                        }`}
                                />
                                {formatStatus(status)}
                            </Badge>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-secondary px-3 py-2.5">
                        <GraduationCap className="h-5 w-5 shrink-0 text-primary" />
                        <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">Academic session</p>
                            <p className="font-semibold text-foreground">
                                {student.admissionSession}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2 xl:grid-cols-4">
                    <ContactItem
                        icon={<Mail className="h-4 w-4" />}
                        label="Email address"
                        value={student.user.email}
                    />

                    <ContactItem
                        icon={<Phone className="h-4 w-4" />}
                        label="Phone number"
                        value={student.user.phone}
                    />

                    <ContactItem
                        icon={<ShieldCheck className="h-4 w-4" />}
                        label="Email verification"
                        value={student.user.isEmailVerified ? "Verified" : "Not verified"}
                        verified={student.user.isEmailVerified}
                    />

                    <ContactItem
                        icon={<CalendarDays className="h-4 w-4" />}
                        label="Admission date"
                        value={formatDate(student.admissionDate)}
                    />
                </div>

                <div className="mt-5 rounded-xl bg-muted/50 px-4 py-3">
                    <p className="text-xs font-medium text-muted-foreground">
                        Discipline
                    </p>
                    <p className="mt-1 font-semibold text-foreground">
                        {student.discipline.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Discipline code: {student.discipline.code}
                    </p>
                </div>
            </div>
        </Card>
    );
}

function ContactItem({
    icon,
    label,
    value,
    verified,
}: {
    icon: React.ReactNode;
    label: string;
    value: string | null | undefined;
    verified?: boolean;
}) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-lg bg-muted p-2 text-muted-foreground">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p
                    className={`mt-1 break-words text-sm font-medium ${verified === true
                        ? "text-emerald-700"
                        : verified === false
                            ? "text-amber-700"
                            : "text-foreground"
                        }`}
                >
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}