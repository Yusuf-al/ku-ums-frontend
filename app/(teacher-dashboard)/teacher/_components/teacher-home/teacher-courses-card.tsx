import Link from "next/link";
import { BookOpen, ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { ITeacherAssignedCourse } from "@/types/teacher.types";
import { colorFor } from "@/lib/teacher-dashboard.utils";
import { ProgressBar } from "../progress-bar";


interface Props {
    courses: ITeacherAssignedCourse[];
    isLoading: boolean;
    isError: boolean;
    onRetry: () => void;
}

// Share of the total weight that belongs to completed assessments
const getCompletedWeight = (course: ITeacherAssignedCourse) =>
    Math.min(
        100,
        course.assessmentComponents
            .filter((a) => a.status === "COMPLETED")
            .reduce((sum, a) => sum + Number(a.weightPercentage || 0), 0),
    );

export function TeacherCoursesCard({ courses, isLoading, isError, onRetry }: Props) {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                    <CardTitle className="text-lg text-[#17364D]">My Courses</CardTitle>
                    <p className="mt-1 text-xs text-slate-500">Courses assigned for the current term</p>
                </div>
                {!isLoading && !isError && <Badge variant="outline">{courses.length}</Badge>}
            </CardHeader>

            <CardContent className="space-y-5">
                {isLoading && <p className="text-sm text-slate-500">Loading courses...</p>}

                {isError && (
                    <p className="text-sm text-red-600">
                        Could not load courses.{" "}
                        <button onClick={onRetry} className="font-semibold underline">Retry</button>
                    </p>
                )}

                {!isLoading && !isError && courses.length === 0 && (
                    <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-sm text-slate-500">
                        No courses are assigned to you yet
                    </p>
                )}

                {courses.map((item) => {
                    const color = colorFor(item.id);
                    const completed = getCompletedWeight(item);

                    return (
                        <div key={item.id} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                                style={{ color, backgroundColor: `${color}18` }}
                            >
                                <BookOpen size={21} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold text-[#17364D]">{item.course.title}</p>
                                    <Badge variant="outline" className="text-[10px]">{item.course.courseCode}</Badge>
                                </div>
                                <p className="mt-1 text-xs text-slate-500">
                                    {item.term.name} · {item.enrolledStudentsCount} students
                                </p>
                                <div className="mt-3 flex items-center gap-3">
                                    <ProgressBar value={completed} color={color} />
                                    <span className="w-10 text-right text-xs text-slate-500">{completed}%</span>
                                </div>
                            </div>

                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}