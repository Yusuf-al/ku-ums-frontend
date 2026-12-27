"use client";

import { useMemo } from "react";
import { Mail, Phone } from "lucide-react";



import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";
import { ITeacherAssignedStudent } from "@/types/teacher.types";
import { Column, DataTable } from "@/components/shared/DataTable";
import { formatStatus } from "@/lib/formatStatus";



interface TeacherStudentsListProps {
    students: ITeacherAssignedStudent[];
    isLoading?: boolean;
}

export function TeacherStudentsList({
    students,
    isLoading = false,
}: TeacherStudentsListProps) {
    const columns = useMemo<Column<ITeacherAssignedStudent>[]>(
        () => [
            {
                key: "student",
                label: "Student",
                sortable: true,
                width: "260px",
                sortValue: (row) => row.user.name,
                render: (row) => {
                    const initials = row.user.name
                        ?.split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase();

                    return (
                        <div className="flex items-center gap-3">
                            <Avatar className="size-10 border">
                                <AvatarImage
                                    src={row.user.profileImage ?? undefined}
                                    alt={row.user.name}
                                />
                                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                                    {initials || "ST"}
                                </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0">
                                <p className="truncate font-semibold text-foreground">
                                    {row.user.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Student ID: {row.user.uid}
                                </p>
                            </div>
                        </div>
                    );
                },
            },
            {
                key: "contact",
                label: "Contact Details",
                width: "250px",
                render: (row) => (
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Mail className="size-3.5 text-muted-foreground/70" />
                            <span className="truncate">
                                {row.user.email || "Not provided"}
                            </span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Phone className="size-3.5 text-muted-foreground/70" />
                            <span>{row.user.phone || "Not provided"}</span>
                        </div>
                    </div>
                ),
            },
            {
                key: "status",
                label: "Status",
                sortable: true,
                width: "130px",
                align: "center",
                sortValue: (row) => row.user.status,
                render: (row) => (
                    <Badge
                        variant="outline"
                        className={
                            row.user.status === "ACTIVE"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-border bg-muted/50 text-muted-foreground"
                        }
                    >
                        {formatStatus(row.user.status)}
                    </Badge>
                ),
            },
            {
                key: "attendance",
                label: "Attendance",
                width: "150px",
                align: "center",
                render: () => (
                    <span className="text-xs text-muted-foreground/70">
                        Coming soon
                    </span>
                ),
            },
        ],
        [],
    );

    return (
        <DataTable
            data={students}
            columns={columns}
            rowKey={(row) => row.id}
            isLoading={isLoading}
            skeletonRows={5}
            defaultSort={{ key: "student", direction: "asc" }}
            emptyMessage="No students found"
            caption="Students enrolled in teacher assigned courses"
            minWidth={850}
        />
    );
}