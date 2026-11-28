"use client";

import { AlertCircle, BookOpen, CheckCircle2, GraduationCap, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTeacherAssignCourses } from "@/hooks/teacher.hook";

import type { ITeacherAssignedCoursesResponse } from "@/types/teacher.types";
import TeacherCourseList from "../../_components/assign-courses/teacher-course-list";

export default function TeacherCoursesPage() {
    const { data, isPending, isError, refetch } = useTeacherAssignCourses();

    const courses =
        (data as ITeacherAssignedCoursesResponse | undefined)?.data ?? [];

    console.log(courses)

    const totalCredits = courses.reduce(
        (sum, course) => sum + (Number(course.course.credit) || 0),
        0
    );
    const totalStudents = courses.reduce(
        (sum, course) => sum + (course.enrolledStudentsCount ?? 0),
        0
    );
    const inProgress = courses.filter(
        (course) => course.status === "IN_PROGRESS"
    ).length;

    return (
        <main className="min-h-screen bg-slate-50/70">
            {/* Side padding scales with screen width: 1.5% of the viewport, kept between 8px and 24px */}
            <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">

                {/* Page header */}
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-cyan-100 p-2.5 text-cyan-800">
                        <BookOpen className="h-5 w-5" />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                            My Assigned Courses
                        </h1>
                        <p className="text-sm text-slate-500">
                            All courses assigned to you this term and beyond.
                        </p>
                    </div>
                </div>

                {/* Summary stats */}
                {!isPending && !isError && (
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <StatCard
                            icon={<BookOpen className="h-5 w-5" />}
                            label="Assigned courses"
                            value={courses.length}
                        />
                        <StatCard
                            icon={<CheckCircle2 className="h-5 w-5" />}
                            label="In progress"
                            value={inProgress}
                        />
                        <StatCard
                            icon={<GraduationCap className="h-5 w-5" />}
                            label="Total credits"
                            value={totalCredits}
                        />
                        <StatCard
                            icon={<Users className="h-5 w-5" />}
                            label="Total students"
                            value={totalStudents}
                        />
                    </div>
                )}

                {/* Loading */}
                {isPending && (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="h-11 border-b bg-slate-50" />
                        <div className="divide-y divide-slate-100">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="flex animate-pulse items-center gap-5 px-5 py-4"
                                >
                                    <div className="space-y-2">
                                        <div className="h-4 w-24 rounded bg-slate-200" />
                                        <div className="h-4 w-48 rounded bg-slate-100" />
                                    </div>
                                    <div className="h-4 w-32 rounded bg-slate-100" />
                                    <div className="h-4 w-28 rounded bg-slate-100" />
                                    <div className="ml-auto h-6 w-20 rounded-full bg-slate-200" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-900">
                            Failed to load assigned courses
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Something went wrong while fetching your courses.
                        </p>

                        <Button
                            variant="outline"
                            className="mt-4"
                            onClick={() => refetch()}
                        >
                            Try again
                        </Button>
                    </div>
                )}

                {/* Course table */}
                {!isPending && !isError && <TeacherCourseList courses={courses} />}
            </div>
        </main>
    );
}

function StatCard({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: number;
}) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">{icon}</div>

            <div className="min-w-0">
                <p className="text-2xl font-bold leading-none text-slate-900">
                    {value}
                </p>
                <p className="mt-1 truncate text-xs font-medium text-slate-500">
                    {label}
                </p>
            </div>
        </div>
    );
}