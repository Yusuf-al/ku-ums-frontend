
"use client";

import { useMemo, useState } from "react";
import type { ICourse, ICourseTerm } from "@/types/course.types";


import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
    BookOpen,
    CalendarDays,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import { Column, DataTable } from "@/components/shared/DataTable";
import CourseOfferDialog from "./course-offer-dialog";
import { formatStatus } from "@/lib/formatStatus";



interface CourseListProps {
    courses: ICourse[];
    terms: ICourseTerm[];

    onStatusUpdate: (
        courseId: string,
        status: ICourse["status"],
    ) => Promise<void>;

    onOfferCourse: (
        courseId: string,
        disciplineId: string,
        termId: string,
        academicTerm: string,
        academicYear: string,
    ) => Promise<void>;

    updatingCourseId?: string | null;
    offeringCourseId?: string | null;
    isLoadingTerms?: boolean;
    isLoading?: boolean;
}

const statusStyles: Record<string, string> = {
    ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
    INACTIVE: "border-border bg-muted/50 text-muted-foreground",
};

export default function CourseList({
    courses,
    terms,
    onStatusUpdate,
    onOfferCourse,
    updatingCourseId = null,
    offeringCourseId = null,
    isLoadingTerms = false,
    isLoading = false,
}: CourseListProps) {
    const [selectedCourse, setSelectedCourse] = useState<ICourse | null>(null);

    const columns = useMemo<Column<ICourse>[]>(
        () => [
            {
                key: "course",
                label: "Course",
                accessor: (row) => row.title,
                sortable: true,
                render: (row) => (
                    <div className="flex min-w-[220px] items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <BookOpen className="size-5" />
                        </div>

                        <div className="min-w-0">
                            <p className="font-semibold text-foreground">
                                {row.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {row.courseCode}
                            </p>
                        </div>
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
                        <p className="font-medium text-foreground">
                            {row.discipline.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {row.discipline.code}
                        </p>
                    </div>
                ),
            },
            {
                key: "credit",
                label: "Credits",
                accessor: (row) => Number(row.credit),
                sortable: true,
                align: "center",
                render: (row) => (
                    <span className="inline-flex items-center rounded-lg bg-amber-50 px-3 py-1 font-bold text-amber-700 ring-1 ring-amber-500/30">
                        {row.credit}
                    </span>
                ),
            },
            {
                key: "status",
                label: "Status",
                accessor: "status",
                sortable: true,
                render: (row) => {
                    const active = row.status === "ACTIVE";
                    const Icon = active ? CheckCircle2 : XCircle;

                    return (
                        <Badge
                            variant="outline"
                            className={statusStyles[row.status] ?? ""}
                        >
                            <Icon className="mr-1 size-3.5" />
                            {formatStatus(row.status)}
                        </Badge>
                    );
                },
            },
            {
                key: "offered",
                label: "Offering",
                accessor: "isOffered",
                sortable: true,
                render: (row) => (
                    <Badge
                        variant={row.isOffered ? "default" : "outline"}
                        className={
                            row.isOffered
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 py-1 px-1.5 rounded-xl"
                                : "text-muted-foreground"
                        }
                    >
                        {row.isOffered ? "Offered" : "Not Offered"}
                    </Badge>
                ),
            },
            {
                key: "actions",
                label: "Actions",
                align: "right",
                render: (row) => {
                    const isUpdating = updatingCourseId === row.id;
                    const isOffering = offeringCourseId === row.id;
                    const isActive = row.status === "ACTIVE";

                    return (
                        <div className="flex min-w-[190px] items-center justify-end gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                isDisabled={isUpdating}
                                onClick={() =>
                                    onStatusUpdate(
                                        row.id,
                                        isActive ? "INACTIVE" : "ACTIVE",
                                    )
                                }
                            >
                                {isUpdating
                                    ? "Updating..."
                                    : isActive
                                        ? "Deactivate"
                                        : "Activate"}
                            </Button>

                            <Button
                                size="sm"
                                isDisabled={!isActive || isOffering}
                                onClick={() => setSelectedCourse(row)}
                            >
                                <CalendarDays />
                                {isOffering ? "Offering..." : "Offer"}
                            </Button>
                        </div>
                    );
                },
            },
        ],
        [updatingCourseId, offeringCourseId, onStatusUpdate],
    );

    return (
        <>
            <DataTable
                data={courses}
                columns={columns}
                rowKey="id"
                isLoading={isLoading}
                skeletonRows={5}
                minWidth={1000}
                caption="Course list"
                emptyMessage="No courses found"
            />

            {selectedCourse && (
                <CourseOfferDialog
                    course={selectedCourse}
                    terms={terms}
                    isLoadingTerms={isLoadingTerms}
                    isOffering={offeringCourseId === selectedCourse.id}
                    onOfferCourse={onOfferCourse}
                    onClose={() => setSelectedCourse(null)}
                />
            )}
        </>
    );
}
