
"use client";

import { Suspense, useMemo } from "react";
import { Users, BookOpen } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { useQueryFilter } from "@/hooks/queries.hook";
import {
    useTeacherAssignedStudents,
    useTeacherAssignCourses,
} from "@/hooks/teacher.hook";

import {
    DataFilters,
    type FilterConfig,
} from "@/components/shared/filter";

import { DataPagination } from "@/components/shared/customePagination";

import { TeacherStudentsList } from "../../_components/teacher-student/teacher-students-list";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const getPositiveNumber = (
    value: string | null,
    fallback: number
) => {
    const number = Number(value);

    return Number.isInteger(number) && number > 0
        ? number
        : fallback;
};

/* -------------------------------------------------------------------------- */
/* Loading fallback                                                           */
/* -------------------------------------------------------------------------- */

function MyStudentsLoading() {
    return (
        <div className="w-full space-y-6 p-4 sm:p-5 lg:p-6 xl:p-8">
            <div className="space-y-2">
                <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
                <div className="h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
                <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
            </div>

            <div className="h-16 animate-pulse rounded-2xl bg-slate-100" />

            <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Main page content                                                          */
/* -------------------------------------------------------------------------- */

function MyStudentPageContent() {
    const { getQuery } = useQueryFilter();

    // URL pagination
    const page = getPositiveNumber(getQuery("page"), 1);
    const limit = getPositiveNumber(getQuery("limit"), 10);

    // URL course filter
    // If no course is selected, fetch all assigned-course students.
    const selectedCourseId = getQuery("courseId");

    const courseId =
        selectedCourseId && selectedCourseId !== "all"
            ? selectedCourseId
            : undefined;

    // Assigned courses
    const {
        data: assignedCoursesResponse,
        isLoading: coursesLoading,
    } = useTeacherAssignCourses();

    const assignedCourses = assignedCoursesResponse?.data ?? [];

    // Assigned students
    const studentsQuery = useTeacherAssignedStudents({
        page,
        limit,
        ...(courseId ? { courseId } : {}),
    });

    const students = studentsQuery.data?.data ?? [];
    const meta = studentsQuery.data?.meta;

    // Course dropdown options
    const courseOptions = useMemo(
        () =>
            assignedCourses.map((item: any) => ({
                value: item.id,
                label: `${item.course.courseCode} - ${item.course.title}`,
            })),
        [assignedCourses]
    );

    // Filter configuration
    const filters: FilterConfig[] = [
        {
            type: "select",
            key: "courseId",
            label: "Course",
            placeholder: "Select course",
            allLabel: "All assigned courses",
            options: courseOptions,
            isLoading: coursesLoading,
            className: "w-full sm:w-[280px]",
        },
    ];

    return (
        <div className="w-full space-y-6 p-4 sm:p-5 lg:p-6 xl:p-8">

            {/* Page heading */}
            <div>
                <div className="flex items-center gap-2">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                        <Users className="size-5" />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        My Students
                    </h1>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                    View students enrolled in your assigned courses.
                </p>
            </div>

            {/* Statistics */}
            <div className="grid gap-4 sm:grid-cols-2">

                {/* Total unique students */}
                <Card className="rounded-2xl border-slate-200 shadow-sm">
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                            <Users className="size-5" />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Total unique students
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {studentsQuery.isLoading
                                    ? "—"
                                    : (meta?.total ?? 0).toLocaleString()}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Assigned courses */}
                <Card className="rounded-2xl border-slate-200 shadow-sm">
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            <BookOpen className="size-5" />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Assigned courses
                            </p>

                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {coursesLoading
                                    ? "—"
                                    : assignedCourses.length}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <DataFilters filters={filters} />

            {/* Student table */}
            {studentsQuery.isError ? (
                <Card className="rounded-2xl border-red-200 shadow-sm">
                    <CardContent className="p-8 text-center">
                        <p className="font-semibold text-red-600">
                            Failed to load students
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            {studentsQuery.error instanceof Error
                                ? studentsQuery.error.message
                                : "Please try refreshing the page."}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <TeacherStudentsList
                    students={students}
                    isLoading={studentsQuery.isLoading}
                />
            )}

            {/* Pagination */}
            {meta && !studentsQuery.isError && (
                <DataPagination
                    totalItems={meta.total}
                    itemLabel="students"
                    isLoading={studentsQuery.isFetching}
                    syncUrl
                />
            )}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Page with Suspense boundary                                                */
/* -------------------------------------------------------------------------- */

export default function MyStudentPage() {
    return (
        <Suspense fallback={<MyStudentsLoading />}>
            <MyStudentPageContent />
        </Suspense>
    );
}
