"use client";

import { useMemo } from "react";
import { ArrowUpRight, Mail, Phone } from "lucide-react";

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";
import { ITeacherAssignedStudent } from "@/types/teacher.types";
import ButtonLink from "@/components/shared/ButtonLink";
import { Column, DataTable } from "@/components/shared/DataTable";
import { getAttendanceLevel, LEVEL_COLORS } from "@/lib/attendance.utils";
import { formatStatus } from "@/lib/formatStatus";



/** One line per course that this teacher teaches the student */
function CourseAttendance({ courses }: Pick<ITeacherAssignedStudent, "courses">) {
    return (
        <ul className="space-y-1.5">
            {courses.map(({ offeredCourseId, course, attendance }) => {
                const { percentage, totalPresent, totalClasses } = attendance;

                return (
                    <li key={offeredCourseId} className="flex items-center gap-2 text-xs">
                        <span className="w-16 shrink-0 font-medium text-foreground" title={course.title}>
                            {course.courseCode}
                        </span>
                        {percentage === null ? (
                            <span className="text-muted-foreground">No classes yet</span>
                        ) : (
                            <>
                                <span
                                    className={`font-semibold ${LEVEL_COLORS[getAttendanceLevel(percentage)].text}`}
                                >
                                    {percentage}%
                                </span>
                                <span className="text-muted-foreground">
                                    ({totalPresent}/{totalClasses})
                                </span>
                            </>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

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
                width: "230px",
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
                width: "230px",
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
                width: "120px",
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
                width: "200px",
                render: (row) => <CourseAttendance courses={row.courses} />,
            },
            {
                key: "cgpa",
                label: "CGPA",
                sortable: true,
                width: "90px",
                align: "center",
                sortValue: (row) => row.cumulativeGpa ?? -1,
                render: (row) =>
                    row.cumulativeGpa === null ? (
                        <span className="text-xs text-muted-foreground" title="No published result yet">
                            —
                        </span>
                    ) : (
                        <span className="font-semibold text-foreground">
                            {row.cumulativeGpa.toFixed(2)}
                        </span>
                    ),
            },
            {
                key: "action",
                label: "Action",
                width: "170px",
                align: "center",
                render: (row) => (
                    <ButtonLink
                        href={`/teacher/dashboard/my-students/${row.id}`}
                        variant="outline"
                        size="sm"
                        aria-label={`View profile of ${row.user.name}`}
                    >
                        View profile
                        <ArrowUpRight className="opacity-60" />
                    </ButtonLink>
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
            minWidth={1040}
        />
    );
}