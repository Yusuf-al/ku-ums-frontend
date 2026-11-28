"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Eye, Mail, MapPin, Phone, UsersRound } from "lucide-react";

import { Card } from "@/components/ui/card";

import type { ITeacherProfile } from "@/types/teacher.types";
import { ACCOUNT_STATUS_OPTIONS, DESIGNATION_OPTIONS } from "../../dashboard/teachers/page";
import { getInitials } from "../../dashboard/offered-courses/offered-course-utils";
import { formatDate } from "@/lib/formateDate";

interface TeacherTableProps {
    teachers: ITeacherProfile[];
}

const getDesignationLabel = (value?: string | null) =>
    DESIGNATION_OPTIONS.find((option) => option.value === value)?.label ?? value ?? undefined;

const getAccountStatusLabel = (value?: string | null) =>
    ACCOUNT_STATUS_OPTIONS.find((option) => option.value === value)?.label ?? value ?? undefined;

const STATUS_STYLES: Record<string, string> = {
    ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
    ON_LEAVE: "bg-amber-50 text-amber-700 ring-amber-600/25",
    RESIGNED: "bg-slate-100 text-slate-600 ring-slate-500/25",
    TERMINATED: "bg-red-50 text-red-700 ring-red-600/25",
};

/** "Computer Science and Engineering Discipline" -> "Computer Science and Engineering" */
const cleanName = (name: string) => name.replace(/\s+discipline$/i, "").trim();


const getProfileHref = (id: string) => `/staff/dashboard/teachers/${id}`;

function TeacherAvatar({ name, src }: { name: string; src?: string | null }) {
    const [failed, setFailed] = useState(false);

    return (
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E5F7FD] text-xs font-bold text-[#007FAE] ring-2 ring-white">
            {src && !failed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src}
                    alt={`${name} profile`}
                    className="h-full w-full object-cover"
                    onError={() => setFailed(true)}
                />
            ) : (
                getInitials(name)
            )}
        </span>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400">
                <UsersRound className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#17364D]">No teachers found</h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                Try changing the search or filters, or create a new teacher.
            </p>
        </div>
    );
}

const headCell =
    "px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500";

export default function TeacherTable({ teachers }: TeacherTableProps) {
    return (
        <Card className="overflow-hidden rounded-2xl border-slate-200/70 p-0 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            {teachers.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[960px] border-collapse text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50/80">
                            <tr>
                                <th className={headCell}>Teacher</th>
                                <th className={headCell}>Contact</th>
                                <th className={headCell}>Discipline</th>
                                <th className={headCell}>Status</th>
                                <th className={headCell}>Joined</th>
                                <th className={`${headCell} text-right`}>Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {teachers.map((teacher) => (
                                <tr key={teacher.id} className="transition-colors hover:bg-slate-50/70">
                                    {/* Teacher: name, ID, designation */}
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <TeacherAvatar
                                                name={teacher.user.name}
                                                src={teacher.user.profileImage}
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-bold text-[#17364D]">
                                                    {teacher.user.name}
                                                </p>
                                                {teacher.employeeOId && (
                                                    <p className="mt-0.5 font-mono text-[11px] font-semibold text-slate-400">
                                                        ID: {teacher.employeeOId}
                                                    </p>
                                                )}
                                                <p className="mt-0.5 truncate text-xs font-semibold text-[#007FAE]">
                                                    {getDesignationLabel(teacher.designation) ?? "—"}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Contact: phone, email, office location */}
                                    <td className="px-5 py-4">
                                        <div className="space-y-1 text-xs text-slate-600">
                                            <p className="flex items-center gap-1.5">
                                                <Phone className="size-3.5 shrink-0 text-slate-400" />
                                                <span className="text-slate-700">
                                                    {teacher.user.phone || "—"}
                                                </span>
                                            </p>
                                            <p className="flex items-center gap-1.5">
                                                <Mail className="size-3.5 shrink-0 text-slate-400" />
                                                <span className="max-w-[200px] truncate">
                                                    {teacher.user.email || "—"}
                                                </span>
                                            </p>
                                            <p className="flex items-center gap-1.5">
                                                <MapPin className="size-3.5 shrink-0 text-slate-400" />
                                                <span className="max-w-[200px] truncate">
                                                    {teacher.officeLocation || "—"}
                                                </span>
                                            </p>
                                        </div>
                                    </td>

                                    {/* Discipline and school */}
                                    <td className="px-5 py-4">
                                        {teacher.discipline ? (
                                            <>
                                                <p className="max-w-[240px] break-words font-semibold text-slate-800">
                                                    {cleanName(teacher.discipline.name)}
                                                </p>
                                                {teacher.school?.name && (
                                                    <p className="mt-1 flex max-w-[240px] items-center gap-1.5 text-xs text-slate-500">
                                                        <Building2 className="size-3.5 shrink-0 text-slate-400" />
                                                        <span className="truncate">{teacher.school.name}</span>
                                                    </p>
                                                )}
                                            </>
                                        ) : (
                                            "—"
                                        )}
                                    </td>

                                    {/* Status */}
                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${STATUS_STYLES[teacher.employmentStatus] ?? STATUS_STYLES.RESIGNED
                                                }`}
                                        >
                                            {getAccountStatusLabel(teacher.employmentStatus)}
                                        </span>
                                    </td>

                                    {/* Joined */}
                                    <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                                        {formatDate(teacher.joiningDate)}
                                    </td>

                                    {/* View profile */}
                                    <td className="px-5 py-4 text-right">
                                        <Link
                                            href={getProfileHref(teacher.id)}
                                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#007FAE] transition-colors hover:border-[#007FAE]/40 hover:bg-[#E5F7FD]"
                                        >
                                            <Eye className="size-3.5" />
                                            View profile
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </Card>
    );
}