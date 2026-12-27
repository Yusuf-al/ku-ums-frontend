"use client";

import { useState } from "react";
import {
    Briefcase,
    CalendarDays,
    Mail,
    Phone,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { TeacherProfile } from "./teacher-profile.types";
import {
    cleanDisciplineName,
    formatDate,
    getDesignationLabel,
    getEmploymentStatusLabel,
} from "./teacher-profile.utils";

interface Props {
    teacher: TeacherProfile;
}

const STATUS_STYLES: Record<string, { badge: string; dot: string }> = {
    ACTIVE: {
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
    },
    ON_LEAVE: {
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
    },
    TERMINATED: {
        badge: "border-red-200 bg-red-50 text-red-700",
        dot: "bg-red-500",
    },
    RESIGNED: {
        badge: "border-border bg-muted text-muted-foreground",
        dot: "bg-slate-400",
    },
};

export default function TeacherProfileHeader({ teacher }: Props) {
    const [imageFailed, setImageFailed] = useState(false);

    const statusKey = teacher.employmentStatus?.toUpperCase() ?? "UNKNOWN";
    const statusStyle = STATUS_STYLES[statusKey] ?? STATUS_STYLES.RESIGNED;

    return (
        <Card className="gap-0 py-0">
            <div className="h-28 bg-hero sm:h-36" />

            <div className="px-5 pb-6 sm:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                        <div className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 border-card bg-secondary shadow-md sm:h-28 sm:w-28">
                            {teacher.user.profileImage && !imageFailed ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={teacher.user.profileImage}
                                    alt={`${teacher.user.name}'s profile`}
                                    className="h-full w-full object-cover"
                                    onError={() => setImageFailed(true)}
                                />
                            ) : (
                                <UserRound className="h-12 w-12 text-primary" />
                            )}
                        </div>

                        <div className="min-w-0 pt-4">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                {teacher.user.name}
                            </h1>

                            <p className="mt-1 font-mono text-sm font-medium text-muted-foreground">
                                Employee ID: {teacher.employeeOId}
                            </p>

                            <Badge
                                variant="outline"
                                className={`mt-2 rounded-full ${statusStyle.badge}`}
                            >
                                <span
                                    className={`mr-1.5 h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                                />
                                {getEmploymentStatusLabel(teacher.employmentStatus)}
                            </Badge>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-secondary px-3 py-2.5">
                        <Briefcase className="h-5 w-5 shrink-0 text-primary" />
                        <div className="min-w-0">
                            <p className="text-xs text-muted-foreground">Designation</p>
                            <p className="font-semibold text-foreground">
                                {getDesignationLabel(teacher.designation) || "Not provided"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2 xl:grid-cols-4">
                    <ContactItem
                        icon={<Mail className="h-4 w-4" />}
                        label="Email address"
                        value={teacher.user.email}
                    />

                    <ContactItem
                        icon={<Phone className="h-4 w-4" />}
                        label="Phone number"
                        value={teacher.user.phone}
                    />

                    <ContactItem
                        icon={<ShieldCheck className="h-4 w-4" />}
                        label="Email verification"
                        value={teacher.user.isEmailVerified ? "Verified" : "Not verified"}
                        verified={teacher.user.isEmailVerified}
                    />

                    <ContactItem
                        icon={<CalendarDays className="h-4 w-4" />}
                        label="Joining date"
                        value={formatDate(teacher.joiningDate)}
                    />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-muted/50 px-4 py-3">
                        <p className="text-xs font-medium text-muted-foreground">
                            Discipline
                        </p>
                        <p className="mt-1 font-semibold text-foreground">
                            {cleanDisciplineName(teacher.discipline?.name) || "Not provided"}
                        </p>
                        {teacher.discipline?.code && (
                            <p className="mt-1 text-xs text-muted-foreground">
                                Discipline code: {teacher.discipline.code}
                            </p>
                        )}
                    </div>

                    <div className="rounded-xl bg-muted/50 px-4 py-3">
                        <p className="text-xs font-medium text-muted-foreground">
                            School
                        </p>
                        <p className="mt-1 font-semibold text-foreground">
                            {teacher.school?.name || "Not provided"}
                        </p>
                    </div>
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