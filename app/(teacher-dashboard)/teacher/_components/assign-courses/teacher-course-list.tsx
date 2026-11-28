import { BookOpen, CalendarDays, Eye, GraduationCap, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ITeacherAssignedCourse } from "@/types/teacher.types";
import Link from "next/link";

interface TeacherCourseListProps {
    courses: ITeacherAssignedCourse[];
}

const STATUS_STYLES: Record<string, { badge: string; dot: string }> = {
    IN_PROGRESS: {
        badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
        dot: "bg-emerald-500",
    },
    COMPLETED: {
        badge: "bg-blue-50 text-blue-700 ring-blue-600/25",
        dot: "bg-blue-500",
    },
    PLANNED: {
        badge: "bg-amber-50 text-amber-700 ring-amber-600/25",
        dot: "bg-amber-500",
    },
};

const DEFAULT_STATUS = {
    badge: "bg-slate-100 text-slate-600 ring-slate-500/25",
    dot: "bg-slate-400",
};

const cleanName = (name: string) => name.replace(/\s+discipline$/i, "").trim();

const headCell =
    "px-5 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500";

export default function TeacherCourseList({ courses }: TeacherCourseListProps) {
    if (!courses.length) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <BookOpen className="h-7 w-7" />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                    No assigned courses
                </h3>

                <p className="mt-1 max-w-sm text-sm text-slate-500">
                    You currently don&apos;t have any assigned courses. Please contact
                    your department administration for more information.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Table header bar */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="font-bold text-slate-900">Course list</h2>
                <span className="text-xs font-medium text-slate-500">
                    {courses.length} course{courses.length > 1 ? "s" : ""}
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50/80">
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

                    <tbody className="divide-y divide-slate-100">
                        {courses.map((course) => {
                            const status = STATUS_STYLES[course.status] ?? DEFAULT_STATUS;
                            return (
                                <tr
                                    key={course.id}
                                    className="transition-colors hover:bg-slate-50/70"
                                >
                                    {/* Course */}
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
                                                <BookOpen className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-cyan-700">
                                                    {course.course.courseCode}
                                                </p>
                                                <p className="mt-0.5 max-w-[260px] truncate font-semibold text-slate-900">
                                                    {course.course.title}
                                                </p>
                                                <p className="mt-0.5 max-w-[260px] truncate font-semibold text-slate-500">
                                                    {course.course.discipline!.name}
                                                </p>
                                                {course.isCompulsory && (
                                                    <span className="mt-1 inline-block rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-semibold text-cyan-700">
                                                        Compulsory
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Discipline */}
                                    <td className="px-5 py-4">
                                        <p className="flex max-w-[220px] items-start gap-1.5 font-medium text-slate-800">
                                            <GraduationCap className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                            <span>{cleanName(course.discipline.name)}</span>
                                        </p>
                                        <p className="mt-0.5 pl-5.5 text-xs text-slate-500">
                                            Code: {course.discipline.code}
                                        </p>
                                    </td>

                                    {/* Term */}
                                    <td className="px-5 py-4">
                                        <p className="flex items-center gap-1.5 whitespace-nowrap font-medium text-slate-800">
                                            <CalendarDays className="size-4 shrink-0 text-slate-400" />
                                            {course.term.name} - {course.term.year}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {course.term.academicSession}
                                        </p>
                                    </td>

                                    {/* Credit */}
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex min-w-9 justify-center rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">
                                            {course.course.credit}
                                        </span>
                                    </td>

                                    {/* Students */}
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                                            <Users className="size-4 text-slate-400" />
                                            {course.enrolledStudentsCount}
                                        </span>
                                    </td>

                                    {/* Status */}
                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${status.badge}`}
                                        >
                                            <span
                                                className={`mr-1.5 size-1.5 rounded-full ${status.dot}`}
                                            />
                                            {course.status.replaceAll("_", " ")}
                                        </span>
                                    </td>

                                    {/* Action (not wired yet) */}
                                    <td className="px-5 py-4 text-right">
                                        <Link
                                            href={`/teacher/dashboard/courses/${course.id}`}
                                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-cyan-700 transition-colors hover:border-cyan-300 hover:bg-cyan-50"
                                        >
                                            <Eye className="size-3.5" />
                                            View
                                        </Link>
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