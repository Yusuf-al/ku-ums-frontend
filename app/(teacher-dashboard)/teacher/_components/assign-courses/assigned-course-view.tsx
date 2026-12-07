"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, BookOpen, GraduationCap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTeacherAssignCourseData } from "@/hooks/teacher.hook";
import CourseInfoCard from "./course-info-card";
import AssessmentSection from "./assesment-section";
import StudentList from "./student-list";

interface Props {
    courseId: string;
    backHref?: string;
    backLabel?: string;
}

export default function AssignedCourseView({
    courseId,
    backHref,
    backLabel = "Back to courses",
}: Props) {
    const { data, isPending, isError, refetch } =
        useTeacherAssignCourseData(courseId);

    const course = data?.data;

    return (
        <main className="min-h-screen bg-slate-50/70">
            <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">
                {/* Page heading */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-cyan-100 p-2.5 text-cyan-800">
                            <BookOpen className="h-5 w-5" />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold text-slate-900">
                                Course Overview
                            </h1>
                            <p className="text-sm text-slate-500">
                                Course details, assessments and enrolled students
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {course && (
                            <Button className="bg-[#075477] hover:bg-[#0088C2]">
                                <Link
                                    href={`/teacher/dashboard/create-result/${courseId}`}
                                    className="flex items-center gap-1"
                                >
                                    <GraduationCap className="mr-2 h-4 w-4" />
                                    <span>Create result</span>
                                </Link>
                            </Button>
                        )}

                        {backHref && (
                            <Button variant="outline">
                                <Link href={backHref} className="flex justify-between gap-1">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    <span>{backLabel}</span>
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Loading */}
                {isPending && <LoadingSkeleton />}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-900">
                            Failed to load course
                        </h3>

                        <p className="mt-1 max-w-sm text-sm text-slate-500">
                            The course could not be loaded. It may not exist, or you may not
                            be assigned to it.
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

                {/* Content */}
                {course && (
                    <>
                        <CourseInfoCard course={course} />

                        <div className="grid items-start gap-5 xl:grid-cols-3">
                            <div className="xl:col-span-2">
                                <AssessmentSection
                                    courseId={courseId}
                                    assessments={course.assessmentComponents ?? []}
                                />
                            </div>

                            <StudentList
                                registrations={course.studentRegistrations ?? []}
                            />
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}

function LoadingSkeleton() {
    return (
        <div className="space-y-5">
            <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />

            <div className="grid gap-5 xl:grid-cols-3">
                <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white xl:col-span-2" />
                <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
        </div>
    );
}