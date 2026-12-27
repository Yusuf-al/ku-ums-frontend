import { BookOpen, CalendarDays, Eye, GraduationCap, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ITeacherAssignedCourse } from "@/types/teacher.types";
import ButtonLink from "@/components/shared/ButtonLink";
import { formatStatus } from "@/lib/formatStatus";

interface TeacherCourseListProps {
    courses: ITeacherAssignedCourse[];
}

const STATUS_STYLES: Record<string, { badge: string; dot: string }> = {
    IN_PROGRESS: {
        badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
        dot: "bg-emerald-500",
    },
    COMPLETED: {
        badge: "bg-secondary text-primary ring-primary/25",
        dot: "bg-secondary0",
    },
    PLANNED: {
        badge: "bg-amber-50 text-amber-700 ring-amber-600/25",
        dot: "bg-amber-500",
    },
};

const DEFAULT_STATUS = {
    badge: "bg-muted text-muted-foreground ring-slate-500/25",
    dot: "bg-slate-400",
};

const cleanName = (name: string) => name.replace(/\s+discipline$/i, "").trim();

const headCell =
    "px-5 py-3.5 text-left text-[11px] font-bold text-muted-foreground";

export default function TeacherCourseList({ courses }: TeacherCourseListProps) {
    if (!courses.length) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground/70">
                    <BookOpen className="h-7 w-7" />
                </div>

                <h3 className="mt-4 font-semibold text-foreground">
                    No assigned courses
                </h3>

                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    You currently don&apos;t have any assigned courses. Please contact
                    your department administration for more information.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            {/* Table header bar */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="font-bold text-foreground">Course list</h2>
                <span className="text-xs font-medium text-muted-foreground">
                    {courses.length} course{courses.length > 1 ? "s" : ""}
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-sm">
                    <thead className="border-b border-border bg-muted/50">
                        <tr>
                            <th className={headCell}>Course</th>
                            <th className={headCell}>Offered Discipline</th>
                            <th className={headCell}>Term / Academic Session</th>
                            <th className={`${headCell} text-center`}>Credit</th>
                            <th className={`${headCell} text-center`}>Students</th>
                            <th className={headCell}>Status</th>
                            <th className={`${headCell} text-right`}>Action</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                        {courses.map((course) => {
                            const status = STATUS_STYLES[course.status] ?? DEFAULT_STATUS;
                            return (
                                <tr
                                    key={course.id}
                                    className="transition-colors hover:bg-muted/50"
                                >
                                    {/* Course */}
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                                                <BookOpen className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-primary">
                                                    {course.course.courseCode}
                                                </p>
                                                <p className="mt-0.5 max-w-[260px] truncate font-semibold text-foreground">
                                                    {course.course.title}
                                                </p>
                                                <p className="mt-0.5 max-w-[260px] truncate font-semibold text-muted-foreground">
                                                    {course.course.discipline!.name}
                                                </p>
                                                {course.isCompulsory && (
                                                    <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                                                        Compulsory
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Discipline */}
                                    <td className="px-5 py-4">
                                        <p className="flex max-w-[220px] items-start gap-1.5 font-medium text-foreground">
                                            <GraduationCap className="mt-0.5 size-4 shrink-0 text-muted-foreground/70" />
                                            <span>{cleanName(course.discipline.name)}</span>
                                        </p>
                                        <p className="mt-0.5 pl-5.5 text-xs text-muted-foreground">
                                            Code: {course.discipline.code}
                                        </p>
                                    </td>

                                    {/* Term */}
                                    <td className="px-5 py-4">
                                        <p className="flex items-center gap-1.5 whitespace-nowrap font-medium text-foreground">
                                            <CalendarDays className="size-4 shrink-0 text-muted-foreground/70" />
                                            {course.term.name} - {course.term.year}
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {course.term.academicSession}
                                        </p>
                                    </td>

                                    {/* Credit */}
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex min-w-9 justify-center rounded-lg bg-muted px-2 py-1 text-xs font-bold text-foreground">
                                            {course.course.credit}
                                        </span>
                                    </td>

                                    {/* Students */}
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                                            <Users className="size-4 text-muted-foreground/70" />
                                            {course.enrolledStudentsCount}
                                        </span>
                                    </td>

                                    {/* Status */}
                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${status.badge}`}
                                        >
                                            <span
                                                className={`mr-1.5 size-1.5 rounded-full ${status.dot}`}
                                            />
                                            {formatStatus(course.status)}
                                        </span>
                                    </td>

                                    {/* Action (not wired yet) */}
                                    <td className="px-5 py-4 text-right">
                                        <ButtonLink variant="outline" size="sm"
                                            href={`/teacher/dashboard/courses/${course.id}`}
                                        >
                                            <Eye />
                                            View
                                        </ButtonLink>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}