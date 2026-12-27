
"use client";

import { BookCheck, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTeacherAssignCourses } from "@/hooks/teacher.hook";
import type { ITeacherAssignedCourse } from "@/types/teacher.types";
import AttendanceCourseList from "../../_components/attendance/attendance-course-list";



export default function AttendancePage() {
    const {
        data,
        isPending,
        isError,
        refetch,
    } = useTeacherAssignCourses();

    const assignedCourses: ITeacherAssignedCourse[] =
        data?.data ?? [];

    return (
        <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 xl:p-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <BookCheck className="h-6 w-6 text-primary" />

                        <h1 className="text-2xl font-bold tracking-tight">
                            Student Attendance
                        </h1>
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Select an assigned course to manage student attendance.
                    </p>
                </div>

                {!isPending && !isError && (
                    <div className="rounded-lg border bg-card px-4 py-2">
                        <p className="text-xs text-muted-foreground">
                            Assigned Courses
                        </p>

                        <p className="text-xl font-bold">
                            {assignedCourses.length}
                        </p>
                    </div>
                )}
            </div>

            {isPending && (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-64 animate-pulse rounded-xl border bg-muted/40"
                        />
                    ))}
                </div>
            )}

            {isError && (
                <div className="flex flex-col items-center rounded-xl border border-dashed py-12 text-center">
                    <AlertCircle className="mb-3 h-9 w-9 text-destructive" />

                    <h3 className="font-semibold">
                        Unable to load courses
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Please try again.
                    </p>

                    <Button
                        className="mt-4"
                        variant="outline"
                        onClick={() => refetch()}
                    >
                        Try again
                    </Button>
                </div>
            )}

            {/* {!isPending && !isError && (
                <AttendanceCourseList courses={assignedCourses} schedules={classSchedule} />
            )} */}
        </div>
    );
}
