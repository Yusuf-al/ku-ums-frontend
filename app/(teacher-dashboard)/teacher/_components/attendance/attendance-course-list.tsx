import { BookOpen } from "lucide-react";

import { timeToMinutes } from "@/lib/schedule.utils";
import type { ClassScheduleItem } from "@/types/schedule.types";
import type { ITeacherAssignedCourse } from "@/types/teacher.types";

import AttendanceCourseCard from "./attendance-course-card";

interface AttendanceCourseListProps {
    courses: ITeacherAssignedCourse[];
    schedules: ClassScheduleItem[];
}

const DAY_ORDER = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];

export default function AttendanceCourseList({
    courses,
    schedules,
}: AttendanceCourseListProps) {
    if (!courses.length) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
                <BookOpen className="mb-3 h-10 w-10 text-muted-foreground" />

                <h3 className="font-semibold">
                    No Assigned Courses
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    You don&apos;t have any assigned courses for attendance.
                </p>
            </div>
        );
    }

    // Class slots of one course, ordered by day and time
    const getSlots = (offeredCourseId: string) =>
        schedules
            .filter((item) => item.offeredCourse.id === offeredCourseId)
            .sort(
                (a, b) =>
                    DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day) ||
                    timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
            );

    return (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
                <AttendanceCourseCard
                    key={course.id}
                    course={course}
                    schedules={getSlots(course.id)}
                />
            ))}
        </div>
    );
}