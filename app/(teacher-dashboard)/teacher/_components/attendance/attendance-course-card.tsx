"use client";

import Link from "next/link";
import {
    BookOpen,
    CalendarClock,
    GraduationCap,
    Users,
    ArrowRight,
} from "lucide-react";

import type { ClassScheduleItem } from "@/types/schedule.types";
import type { ITeacherAssignedCourse } from "@/types/teacher.types";

interface AttendanceCourseCardProps {
    course: ITeacherAssignedCourse;
    /** Class slots of this course (attendance is taken per class schedule) */
    schedules: ClassScheduleItem[];
}

const shortDay = (day: string) => day.charAt(0) + day.slice(1, 3).toLowerCase();

export default function AttendanceCourseCard({
    course,
    schedules,
}: AttendanceCourseCardProps) {
    return (
        <div className="flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BookOpen className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-primary">
                            {course.course.courseCode}
                        </p>

                        <h3 className="mt-1 line-clamp-2 font-semibold">
                            {course.course.title}
                        </h3>
                    </div>
                </div>

                <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs">
                    {course.course.credit} Credits
                </span>
            </div>

            <div className="mt-5 space-y-3 border-t pt-4">
                <div className="flex items-start gap-3">
                    <GraduationCap className="mt-0.5 h-4 w-4 text-muted-foreground" />

                    <div>
                        <p className="text-xs text-muted-foreground">
                            Discipline
                        </p>
                        <p className="text-sm font-medium">
                            {course.discipline.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Code: {course.discipline.code}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <BookOpen className="mt-0.5 h-4 w-4 text-muted-foreground" />

                    <div>
                        <p className="text-xs text-muted-foreground">
                            Academic Term
                        </p>
                        <p className="text-sm font-medium">
                            {course.term.name} - {course.term.year}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Session: {course.term.academicSession}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-muted-foreground" />

                    <p className="text-sm">
                        <span className="font-semibold">
                            {course.enrolledStudentsCount}
                        </span>{" "}
                        Enrolled Students
                    </p>
                </div>
            </div>

            {/* One button per class schedule */}
            <div className="mt-auto space-y-2 border-t pt-4">
                <p className="text-xs text-muted-foreground">Take attendance for</p>

                {schedules.length > 0 ? (
                    schedules.map((schedule) => (
                        <Link
                            key={schedule.id}
                            href={`/teacher/dashboard/attendance/${schedule.id}`}
                            className="flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                        >
                            <span className="min-w-0">
                                {shortDay(schedule.day)} · {schedule.startTime} -{" "}
                                {schedule.endTime}
                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                    Room {schedule.classroom.roomNo}
                                </span>
                            </span>

                            <ArrowRight className="h-4 w-4 shrink-0" />
                        </Link>
                    ))
                ) : (
                    <p className="flex items-center gap-2 rounded-md border border-dashed px-3 py-2.5 text-xs text-muted-foreground">
                        <CalendarClock className="h-4 w-4" />
                        No class schedule yet
                    </p>
                )}
            </div>
        </div>
    );
}