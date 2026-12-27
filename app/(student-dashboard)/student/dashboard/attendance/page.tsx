"use client";

import { useMemo } from "react";

import { useAverageAttendance } from "@/hooks/attendance.hook";
import { useStudentRegisterCourses } from "@/hooks/use-student";
import { IAverageAttendanceData } from "@/types/attendance.types";
import { IRegisteredCourse } from "@/types/course.types";
import CourseAttendanceCard, { CourseAttendanceRow } from "../../_components/attendance/course-attendance-card";
import { MessageCard, PageSkeleton } from "../../_components/attendance/attendance-states";
import AttendanceOverviewCard from "../../_components/attendance/attendance-overview-card";



const normalize = (code: string) => code.replace(/\s+/g, "").toUpperCase();

export default function StudentAttendancePage() {
    const { data: averageData, isPending: attendanceLoading } = useAverageAttendance();
    const { data, isPending, isError } = useStudentRegisterCourses();

    const averageAttendance = averageData?.data as IAverageAttendanceData | undefined;

    // The API may return a message instead of a list when nothing exists.
    const registeredCourses: IRegisteredCourse[] = Array.isArray(data?.data) ? data.data : [];

    // One row per REGISTERED course; a course missing from the attendance data gets 0%
    const rows = useMemo<CourseAttendanceRow[]>(() => {
        const byCode = new Map(
            (averageAttendance?.courses ?? []).map((c) => [normalize(c.courseCode), c]),
        );

        return registeredCourses
            .map((item) => {
                const match = byCode.get(normalize(item.course.courseCode));
                return {
                    id: item.id,
                    courseCode: item.course.courseCode,
                    title: item.course.title,
                    credit: item.course.credit,
                    totalConductedLectures: match?.totalConductedLectures ?? 0,
                    totalPresent: match?.totalPresent ?? 0,
                    totalAbsent: match?.totalAbsent ?? 0,
                    percentage: match?.attendancePercentage ?? 0,
                };
            })
            .sort((a, b) => a.courseCode.localeCompare(b.courseCode));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, averageAttendance]);

    if (isPending || attendanceLoading) return <PageSkeleton />;

    if (isError) {
        return (
            <MessageCard
                tone="error"
                title="Could not load your courses"
                description="Please refresh the page or try again later."
            />
        );
    }

    if (rows.length === 0) {
        return (
            <MessageCard
                title="No registered courses"
                description="Your attendance will appear here after you register for a term."
            />
        );
    }

    const overall = averageAttendance?.overall;

    return (
        <main className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">My Attendance</h1>
                <p className="mt-1 text-sm text-muted-foreground">Course-wise attendance for your registered courses</p>
            </div>

            <AttendanceOverviewCard
                percentage={overall?.attendancePercentage ?? 0}
                totalLectures={overall?.totalConductedLectures ?? 0}
                totalPresent={overall?.totalPresent ?? 0}
                totalAbsent={overall?.totalAbsent ?? 0}
            />

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
                {rows.map((row) => (
                    <CourseAttendanceCard key={row.id} row={row} />
                ))}
            </section>
        </main>
    );
}