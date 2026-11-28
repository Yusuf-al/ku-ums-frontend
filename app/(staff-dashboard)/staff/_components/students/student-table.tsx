"use client";

import Link from "next/link";
import {
    Users,
    Eye,
    Mail,
    Phone,
    GraduationCap,
    CalendarDays,
    UserRound,
    ArrowUpRight,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import type { Student } from "../types";
import { Column, DataTable } from "@/components/shared/DataTable";

interface StudentTableProps {
    students: Student[];
}

const statusStyles: Record<string, string> = {
    ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
    INACTIVE: "border-slate-200 bg-slate-100 text-slate-600",
    Inactive: "border-slate-200 bg-slate-100 text-slate-600",
    AT_RISK: "border-amber-200 bg-amber-50 text-amber-700",
    "At risk": "border-amber-200 bg-amber-50 text-amber-700",
    SUSPENDED: "border-rose-200 bg-rose-50 text-rose-700",
    Suspended: "border-rose-200 bg-rose-50 text-rose-700",
};

const avatarPalette = [
    "bg-cyan-100 text-cyan-800",
    "bg-emerald-100 text-emerald-800",
    "bg-violet-100 text-violet-800",
    "bg-orange-100 text-orange-800",
    "bg-sky-100 text-sky-800",
    "bg-rose-100 text-rose-800",
];

function getAvatarColor(name: string) {
    const hash = [...(name || "Student")].reduce(
        (sum, char) => sum + char.charCodeAt(0),
        0,
    );

    return avatarPalette[hash % avatarPalette.length];
}

function getInitials(name: string) {
    return (name || "Student")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function getStatusStyle(status: string) {
    return (
        statusStyles[status] ??
        "border-slate-200 bg-slate-50 text-slate-600"
    );
}

function StatusBadge({ status }: { status: string }) {
    const normalizedStatus = status.replaceAll("_", " ");

    const isActive = ["ACTIVE", "Active"].includes(status);
    const isAtRisk = ["AT_RISK", "At risk"].includes(status);

    return (
        <Badge
            variant="outline"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(status)}`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${isActive
                    ? "bg-emerald-500"
                    : isAtRisk
                        ? "bg-amber-500"
                        : "bg-current opacity-60"
                    }`}
            />
            <span className="capitalize">
                {normalizedStatus.toLowerCase()}
            </span>
        </Badge>
    );
}

function StudentAvatar({ name }: { name: string }) {
    return (
        <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${getAvatarColor(name)}`}
        >
            {getInitials(name)}
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
            <div className="rounded-2xl bg-cyan-50 p-4">
                <Users className="h-7 w-7 text-cyan-700" />
            </div>

            <div>
                <h3 className="font-semibold text-slate-800">
                    No students found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                    Students will appear here when records are available.
                </p>
            </div>
        </div>
    );
}

function StudentContact({
    email,
    phone,
}: {
    email?: string | null;
    phone?: string | null;
}) {
    return (
        <div className="min-w-0 space-y-1.5">
            <div className="flex min-w-0 items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span
                    className="truncate text-sm text-slate-700"
                    title={email || ""}
                >
                    {email || "No email"}
                </span>
            </div>

            <div className="flex min-w-0 items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span
                    className="truncate text-xs text-slate-500"
                    title={phone || ""}
                >
                    {phone || "No phone"}
                </span>
            </div>
        </div>
    );
}

export function StudentTable({ students }: StudentTableProps) {
    type Student = StudentTableProps["students"][number];
    console.log(students)

    const columns: Column<Student>[] = [
        {
            key: "student",
            label: "Student",
            width: "19%",
            accessor: (student) => student.user.name,
            sortable: true,
            render: (student) => (
                <div className="flex min-w-0 items-center gap-2.5">
                    <StudentAvatar name={student.user.profileImage ?? student.user.name} />

                    <div className="min-w-0">
                        <p
                            className="truncate text-sm font-semibold text-[#17364D]"
                            title={student.user.name}
                        >
                            {student.user.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">Student</p>
                    </div>
                </div>
            ),
            headClassName: "pl-5",
            className: "pl-5",
        },
        {
            key: "contact",
            label: "Contact",
            width: "19%",
            render: (student) => (
                <StudentContact
                    email={student.user.email}
                    phone={student.user.phone}
                />
            ),
        },
        {
            key: "uid",
            label: "UID",
            width: "11%",
            accessor: "studentId",
            sortable: true,
            render: (student) => (
                <span
                    className="block truncate font-mono text-xs font-medium text-slate-700"
                    title={student.studentId}
                >
                    {student.studentId}
                </span>
            ),
        },
        {
            key: "discipline",
            label: "Discipline",
            width: "15%",
            accessor: (student) => student.discipline?.name,
            sortable: true,
            render: (student) => (
                <div className="flex min-w-0 items-center gap-2">
                    <GraduationCap className="h-4 w-4 shrink-0 text-cyan-700" />
                    <span
                        className="truncate text-sm text-slate-700"
                        title={student.discipline?.name}
                    >
                        {student.discipline?.name || "—"}
                    </span>
                </div>
            ),
        },
        {
            key: "academic-session",
            label: "Academic Session",
            width: "13%",
            accessor: (student: Student) =>
                student.termRegistrations[0]?.academicTerm?.academicSession,
            sortable: true,
            render: (student) => {
                const academicSession =
                    student.termRegistrations[0]?.academicTerm?.academicSession;

                return (
                    <div className="flex min-w-0 items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span
                            className="truncate text-xs font-medium text-slate-600"
                            title={academicSession || ""}
                        >
                            {academicSession || "—"}
                        </span>
                    </div>
                );
            },
        },
        {
            key: "admission-session",
            label: "Admission Session",
            width: "13%",
            accessor: "admissionSession",
            sortable: true,
            render: (student) => (
                <div className="flex min-w-0 items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate text-xs font-medium text-slate-600">
                        {student.admissionSession || "—"}
                    </span>
                </div>
            ),
        },
        {
            key: "status",
            label: "Status",
            width: "10%",
            accessor: "status",
            sortable: true,
            render: (student) => <StatusBadge status={student.status} />,
        },
        {
            key: "profile",
            label: "Profile",
            width: "13%",
            align: "right",
            render: (student) => (
                <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5 rounded-lg border-cyan-200 px-2.5 text-xs font-semibold text-cyan-800 transition-colors hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-900"
                >
                    <Link href={`/staff/dashboard/students/${student.id}`}>
                        <span>View</span>
                        <ArrowUpRight className="h-3 w-3 opacity-60" />
                    </Link>
                </Button>
            ),
            headClassName: "pr-5",
            className: "pr-5",
        },
    ];

    return (
        <div className="space-y-0">
            {/* Table Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-t-2xl border border-b-0 border-slate-200 bg-white px-5 py-5 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <Users className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-lg font-bold tracking-tight text-[#17364D]">
                            Students
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            Manage and view student records
                        </p>
                    </div>
                </div>

                <Badge
                    variant="outline"
                    className="rounded-full border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600"
                >
                    <Users className="mr-1.5 h-3.5 w-3.5" />
                    {students.length}{" "}
                    {students.length === 1 ? "student" : "students"}
                </Badge>
            </div>

            {/* Reusable DataTable */}
            <DataTable<Student>
                data={students}
                columns={columns}
                rowKey="id"
                isLoading={false}
                skeletonRows={5}
                emptyMessage="No students found"
                emptyState={<EmptyState />}
                caption="Student directory"
                minWidth={1100}
                tableClassName="table-fixed"
                defaultSort={{
                    key: "student",
                    direction: "asc",
                }}
            />
        </div>
    );
}