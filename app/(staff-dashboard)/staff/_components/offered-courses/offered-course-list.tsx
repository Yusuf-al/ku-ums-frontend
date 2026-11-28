
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BookOpen, Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";


import { IOfferedCourse } from "@/types/offered-course.types";
import { Column, DataTable } from "@/components/shared/DataTable";

interface OfferedCourseListProps {
    offeredCourses: IOfferedCourse[];
    getDetailsHref?: (offeredCourse: IOfferedCourse) => string;
    isLoading?: boolean;
}

const defaultDetailsHref = (offeredCourse: IOfferedCourse) =>
    `/staff/dashboard/offered-courses/${offeredCourse.id}`;

const statusStyles: Record<string, string> = {
    PLANNED: "border-blue-200 bg-blue-50 text-blue-700",
    IN_PROGRESS: "border-amber-200 bg-amber-50 text-amber-700",
    COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    CANCELLED: "border-red-200 bg-red-50 text-red-700",
    ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
    INACTIVE: "border-slate-200 bg-slate-50 text-slate-600",
};

function EmptyState() {
    return (
        <div className="flex h-60 flex-col items-center justify-center gap-2 px-4 text-center">
            <div className="rounded-full bg-muted p-4">
                <BookOpen className="size-7 text-muted-foreground" />
            </div>

            <p className="font-semibold">No offered courses found</p>

            <p className="text-sm text-muted-foreground">
                Courses will appear here once they are offered in a term.
            </p>
        </div>
    );
}

export default function OfferedCourseList({
    offeredCourses,
    getDetailsHref = defaultDetailsHref,
    isLoading = false,
}: OfferedCourseListProps) {

    const columns = useMemo<Column<IOfferedCourse>[]>(
        () => [
            {
                key: "course",
                label: "Course",
                accessor: (row) => row.course.title,
                sortable: true,
                render: (row) => (
                    <div className="min-w-[180px]">
                        <p className="font-semibold text-[#17364D]">
                            {row.course.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {row.course.courseCode}
                        </p>
                    </div>
                ),
            },
            {
                key: "discipline",
                label: "Discipline",
                accessor: (row) => row.discipline.name,
                sortable: true,
                render: (row) => (
                    <div>
                        <p className="font-medium text-slate-700">
                            {row.discipline.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {row.discipline.code}
                        </p>
                    </div>
                ),
            },
            {
                key: "term",
                label: "Term",
                accessor: (row) => row.term.termNo,
                sortable: true,
                render: (row) => (
                    <div>
                        <p className="font-medium text-slate-700">
                            {row.term.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {row.academicYear}
                        </p>
                    </div>
                ),
            },
            {
                key: "credit",
                label: "Credits",
                accessor: (row) => Number(row.course.credit),
                sortable: true,
                align: "center",
                render: (row) => (
                    <span className="font-medium">
                        {row.course.credit}
                    </span>
                ),
            },
            {
                key: "capacity",
                label: "Capacity",
                accessor: "capacity",
                sortable: true,
                align: "center",
                render: (row) => (
                    <span className="font-medium">
                        {row.capacity ?? "Unlimited"}
                    </span>
                ),
            },
            {
                key: "instructors",
                label: "Instructors",
                accessor: (row) => row.instructorIds.length,
                sortable: true,
                align: "center",
                render: (row) => (
                    <span className="font-medium">
                        {row.instructorIds.length}
                    </span>
                ),
            },
            {
                key: "status",
                label: "Status",
                accessor: "status",
                sortable: true,
                render: (row) => {
                    const status = row.status.toUpperCase();

                    return (
                        <Badge
                            variant="outline"
                            className={
                                statusStyles[status] ??
                                "border-slate-200 bg-slate-50 text-slate-600"
                            }
                        >
                            {status.replaceAll("_", " ")}
                        </Badge>
                    );
                },
            },
            {
                key: "actions",
                label: "Actions",
                align: "center",
                render: (row) => (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-lg text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                    >
                        <Link
                            href={getDetailsHref(row)}
                            aria-label={`View ${row.course.title} details`}
                        >
                            <Eye className="size-4" />
                        </Link>
                    </Button>
                ),
            },
        ],
        [getDetailsHref]
    );

    return (
        <div className="space-y-3">
            <DataTable
                data={offeredCourses}
                columns={columns}
                rowKey="id"
                isLoading={isLoading}
                skeletonRows={5}
                minWidth={1050}
                caption="Offered courses"
                emptyState={<EmptyState />}
            />

            {!isLoading && offeredCourses.length > 0 && (
                <div className="px-2">
                    <p className="text-xs text-muted-foreground">
                        Showing{" "}
                        <span className="font-semibold text-foreground">
                            {offeredCourses.length}
                        </span>{" "}
                        offered{" "}
                        {offeredCourses.length === 1 ? "course" : "courses"}
                    </p>
                </div>
            )}
        </div>
    );
}
