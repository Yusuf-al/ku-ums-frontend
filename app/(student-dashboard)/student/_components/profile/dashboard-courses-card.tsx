import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IRegisteredCourse } from "@/types/course.types";
import { COURSE_COLORS } from "@/lib/student-dashboard.utils";
import { ICourseAttendance } from "@/types/attendance.types";
import AttendanceBadge from "./attendance-badge";
import { findCourseAttendance } from "@/lib/attendance.utils";


interface DashboardCoursesCardProps {
    courses: IRegisteredCourse[];
    totalCount: number;
    isLoading: boolean;
    attendanceMap: Map<string, ICourseAttendance>;
}

export default function DashboardCoursesCard({
    courses,
    totalCount,
    isLoading,
    attendanceMap, // new
}: DashboardCoursesCardProps) {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                    <CardTitle className="text-lg text-[#17364D]">My Courses</CardTitle>
                    <p className="mt-1 text-xs text-slate-500">
                        {totalCount > 3
                            ? `Showing 3 of ${totalCount} registered courses`
                            : "Your registered courses"}
                    </p>
                </div>
                <Button variant="ghost" className="text-xs text-[#008DBF]">
                    <Link href="/student/dashboard/my-courses">
                        View all <ArrowUpRight size={15} className="ml-1" />
                    </Link>
                </Button>
            </CardHeader>

            <CardContent className="space-y-5">
                {isLoading &&
                    [0, 1, 2].map((i) => (
                        <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                    ))}

                {!isLoading && courses.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                        You have no registered courses yet.
                    </p>
                )}

                {courses.map((item, index) => {
                    const { color, tint } = COURSE_COLORS[index % COURSE_COLORS.length];
                    const instructors = (item.instructors ?? []).map((i) => i.name).join(", ");

                    return (
                        <div key={item.id} className="flex items-center gap-3">
                            <div
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                                style={{ color, backgroundColor: tint }}
                            >
                                <BookOpen size={21} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold text-[#17364D]">{item.course.title}</p>
                                    <Badge variant="outline" className="text-[10px]">
                                        {item.course.courseCode}
                                    </Badge>
                                </div>
                                <p className="mt-1 truncate text-xs text-slate-500">
                                    {instructors ? `Instructor: ${instructors}` : "Instructor not assigned"}
                                </p>
                                <div className="mt-2">
                                    <AttendanceBadge
                                        attendance={findCourseAttendance(attendanceMap, item.course.courseCode)}
                                        showHint
                                    />
                                </div>
                            </div>

                            <div className="shrink-0 rounded-lg bg-amber-50 px-2.5 py-1 text-center">
                                <p className="text-sm font-extrabold leading-none text-amber-700">
                                    {item.course.credit}
                                </p>
                                <p className="mt-0.5 text-[9px] font-bold uppercase text-amber-600">Credit</p>
                            </div>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}