"use client";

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

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import ButtonLink from "@/components/shared/ButtonLink";
import BlockStudentButton from "@/components/shared/studentProfile/block-student-button";

interface StudentTableProps {
    students: Student[];
}

const statusStyles: Record<string, string> = {
    ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
    INACTIVE: "border-border bg-muted text-muted-foreground",
    Inactive: "border-border bg-muted text-muted-foreground",
    AT_RISK: "border-amber-200 bg-amber-50 text-amber-700",
    "At risk": "border-amber-200 bg-amber-50 text-amber-700",
    SUSPENDED: "border-rose-200 bg-rose-50 text-rose-700",
    BLOCKED: "border-rose-200 bg-rose-50 text-rose-700",
    Suspended: "border-rose-200 bg-rose-50 text-rose-700",
};

const avatarPalette = [
    "bg-secondary text-primary",
    "bg-emerald-100 text-emerald-800",
    "bg-violet-100 text-violet-800",
    "bg-orange-100 text-orange-800",
    "bg-secondary text-primary",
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
        "border-border bg-muted/50 text-muted-foreground"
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

function StudentAvatar({ name, image }: { name: string; image?: string | null }) {
    return (
        <Avatar className="h-10 w-10 rounded-lg after:rounded-lg">
            <AvatarImage src={image ?? undefined} alt="" className="rounded-lg" />
            <AvatarFallback className={`rounded-lg text-sm font-bold ${getAvatarColor(name)}`}>
                {getInitials(name)}
            </AvatarFallback>
        </Avatar>
    );
}

function EmptyState() {
    return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
            <div className="rounded-xl bg-secondary p-4">
                <Users className="h-7 w-7 text-primary" />
            </div>

            <div>
                <h3 className="font-semibold text-foreground">
                    No students found
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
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
                <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
                <span
                    className="truncate text-sm text-foreground"
                    title={email || ""}
                >
                    {email || "No email"}
                </span>
            </div>

            <div className="flex min-w-0 items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
                <span
                    className="truncate text-xs text-muted-foreground"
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

    const columns: Column<Student>[] = [
        {
            key: "student",
            label: "Student",
            width: "16%",
            accessor: (student) => student.user.name,
            sortable: true,
            render: (student) => (
                <div className="flex min-w-0 items-center gap-2.5">
                    <StudentAvatar name={student.user.name} image={student.user.profileImage} />

                    <div className="min-w-0">
                        <p
                            className="truncate text-sm font-semibold text-foreground"
                            title={student.user.name}
                        >
                            {student.user.name}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground/70">Student</p>
                    </div>
                </div>
            ),
            headClassName: "pl-5",
            className: "pl-5",
        },
        {
            key: "contact",
            label: "Contact",
            width: "17%",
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
            width: "8%",
            accessor: "studentId",
            sortable: true,
            render: (student) => (
                <span
                    className="block truncate font-mono text-xs font-medium text-foreground"
                    title={student.studentId}
                >
                    {student.studentId}
                </span>
            ),
        },
        {
            key: "discipline",
            label: "Discipline",
            width: "13%",
            accessor: (student) => student.discipline?.name,
            sortable: true,
            render: (student) => (
                <div className="flex min-w-0 items-center gap-2">
                    <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
                    <span
                        className="truncate text-sm text-foreground"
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
            width: "10%",
            accessor: (student: Student) =>
                student.termEnrollments?.[0]?.term.academicSession,
            sortable: true,
            render: (student) => {
                const academicSession =
                    student.termEnrollments?.[0]?.term.academicSession;

                return (
                    <div className="flex min-w-0 items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
                        <span
                            className="truncate text-xs font-medium text-muted-foreground"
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
            width: "9%",
            accessor: "admissionSession",
            sortable: true,
            render: (student) => (
                <div className="flex min-w-0 items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
                    <span className="truncate text-xs font-medium text-muted-foreground">
                        {student.admissionSession || "—"}
                    </span>
                </div>
            ),
        },
        {
            key: "status",
            label: "Status",
            width: "9%",
            accessor: "status",
            sortable: true,
            render: (student) => <StatusBadge status={student.status} />,
        },
        {
            key: "profile",
            label: "Actions",
            width: "18%",
            align: "right",
            render: (student) => (
                <div className="flex justify-end gap-2">
                    <BlockStudentButton
                        size="sm"
                        student={{ id: student.id, name: student.user.name, status: student.status }}
                    />
                    <ButtonLink href={`/staff/dashboard/students/${student.id}`} variant="outline" size="sm">View<ArrowUpRight className="opacity-60" /></ButtonLink>
                </div>
            ),
            headClassName: "pr-5",
            className: "pr-5",
        },
    ];

    return (
        <div className="space-y-0">
            {/* Table Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-t-2xl border border-b-0 border-border bg-card px-5 py-5 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Users className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-lg font-bold tracking-tight text-foreground">
                            Students
                        </h2>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Manage and view student records
                        </p>
                    </div>
                </div>

                <Badge
                    variant="outline"
                    className="rounded-full border-border bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground"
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
                minWidth={1400}
                tableClassName="table-fixed"
                defaultSort={{
                    key: "student",
                    direction: "asc",
                }}
            />
        </div>
    );
}