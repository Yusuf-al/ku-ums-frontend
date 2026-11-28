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
        badge: "border-slate-200 bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
    },
};

export default function TeacherProfileHeader({ teacher }: Props) {
    const [imageFailed, setImageFailed] = useState(false);

    const statusKey = teacher.employmentStatus?.toUpperCase() ?? "UNKNOWN";
    const statusStyle = STATUS_STYLES[statusKey] ?? STATUS_STYLES.RESIGNED;

    return (
        <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
            <div className="h-28 bg-gradient-to-r from-cyan-700 via-cyan-600 to-teal-500 sm:h-36" />

            <div className="px-5 pb-6 sm:px-8">
                <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex min-w-0 items-end gap-4">
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-cyan-50 shadow-md sm:h-28 sm:w-28">
                            {teacher.user.profileImage && !imageFailed ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={teacher.user.profileImage}
                                    alt={`${teacher.user.name}'s profile`}
                                    className="h-full w-full object-cover"
                                    onError={() => setImageFailed(true)}
                                />
                            ) : (
                                <UserRound className="h-12 w-12 text-cyan-700" />
                            )}
                        </div>

                        <div className="min-w-0 pb-1">
                            <h1 className="break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                {teacher.user.name}
                            </h1>

                            <p className="mt-1 font-mono text-sm font-medium text-slate-500">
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

                    <div className="flex items-center gap-2 rounded-xl border border-cyan-100 bg-cyan-50/70 px-3 py-2.5">
                        <Briefcase className="h-5 w-5 shrink-0 text-cyan-700" />
                        <div className="min-w-0">
                            <p className="text-xs text-slate-500">Designation</p>
                            <p className="font-semibold text-slate-800">
                                {getDesignationLabel(teacher.designation) || "Not provided"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 xl:grid-cols-4">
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
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Discipline
                        </p>
                        <p className="mt-1 font-semibold text-slate-800">
                            {cleanDisciplineName(teacher.discipline?.name) || "Not provided"}
                        </p>
                        {teacher.discipline?.code && (
                            <p className="mt-1 text-xs text-slate-500">
                                Discipline code: {teacher.discipline.code}
                            </p>
                        )}
                    </div>

                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            School
                        </p>
                        <p className="mt-1 font-semibold text-slate-800">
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
            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-slate-500">{label}</p>
                <p
                    className={`mt-1 break-words text-sm font-medium ${verified === true
                        ? "text-emerald-700"
                        : verified === false
                            ? "text-amber-700"
                            : "text-slate-800"
                        }`}
                >
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}