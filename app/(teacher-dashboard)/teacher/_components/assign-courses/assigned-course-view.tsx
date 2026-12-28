"use client";

import { AlertCircle, BookOpen, GraduationCap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTeacherAssignCourseData } from "@/hooks/teacher.hook";
import CourseInfoCard from "./course-info-card";
import CourseChatButton from "./course-chat-button";
import AssessmentSection from "./assesment-section";
import StudentList from "./student-list";
import ButtonLink from "@/components/shared/ButtonLink";
import BackButton from "@/components/shared/BackButton";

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
        <main className="min-h-screen">
            <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">
                {/* Page heading */}
                {backHref && <BackButton href={backHref}>{backLabel}</BackButton>}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-secondary p-2.5 text-primary">
                            <BookOpen className="h-5 w-5" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                Course Overview
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Course details, assessments and enrolled students
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {course && (
                            <>
                                <CourseChatButton course={course} />
                                <ButtonLink href={`/teacher/dashboard/create-result/${courseId}`}><GraduationCap />Create result</ButtonLink>
                            </>
                        )}
                    </div>
                </div>

                {/* Loading */}
                {isPending && <LoadingSkeleton />}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-4 font-semibold text-foreground">
                            Failed to load course
                        </h3>

                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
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
            <div className="h-56 animate-pulse rounded-xl border border-border bg-card" />

            <div className="grid gap-5 xl:grid-cols-3">
                <div className="h-80 animate-pulse rounded-xl border border-border bg-card xl:col-span-2" />
                <div className="h-80 animate-pulse rounded-xl border border-border bg-card" />
            </div>
        </div>
    );
}