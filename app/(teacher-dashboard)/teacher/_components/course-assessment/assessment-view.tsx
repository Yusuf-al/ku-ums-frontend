"use client";

import Link from "next/link";
import { AlertCircle, ClipboardList } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCourseAssessmentData } from "@/hooks/ca.hook";

import { isResultPageType } from "@/lib/assesment.utils";
import AssessmentInfoCard from "./assessment-info-card";
import StudentMarksTable from "./student-marks-table";
import QuizPanel from "../quiz/quiz-panel";
import BackButton from "@/components/shared/BackButton";

interface Props {
    assessmentId: string;
}

export default function AssessmentView({ assessmentId }: Props) {
    const { data, isPending, isError, refetch } =
        useCourseAssessmentData(assessmentId);

    const assessmentData = data?.data;

    return (
        <main>
            <div className="space-y-5">
                {/* Page heading */}
                {assessmentData && (
                        <BackButton href={`/teacher/dashboard/courses/${assessmentData.offeredCourse.id}`}>Back to course</BackButton>
                    )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-secondary p-2.5 text-primary">
                            <ClipboardList className="h-5 w-5" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">Assessment</h1>
                            <p className="text-sm text-muted-foreground">
                                Assessment details and student marks
                            </p>
                        </div>
                    </div>

                </div>

                {/* Loading */}
                {isPending && (
                    <div className="space-y-5">
                        <div className="h-52 animate-pulse rounded-xl border border-border bg-card" />
                        <div className="h-80 animate-pulse rounded-xl border border-border bg-card" />
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-4 font-semibold text-foreground">
                            Failed to load assessment
                        </h3>

                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                            The assessment could not be loaded. It may not exist, or you may
                            not have access to it.
                        </p>

                        <Button variant="outline" className="mt-4" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                )}

                {/* Content */}
                {assessmentData && (
                    <>
                        <AssessmentInfoCard data={assessmentData} />
                        {assessmentData.assessment.type === "QUIZ" && (
                            <QuizPanel
                                assessmentId={assessmentData.assessment.id}
                                offeredCourseId={assessmentData.offeredCourse.id}
                                quiz={assessmentData.assessment.quiz}
                            />
                        )}

                        {isResultPageType(assessmentData.assessment.type) ? (
                            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                                Attendance and final exam marks are now entered on the{" "}
                                <Link
                                    href={`/teacher/dashboard/create-result/${assessmentData.offeredCourse.id}`}
                                    className="underline"
                                >
                                    Create Result page
                                </Link>
                                . This assessment is not used anymore, so you can delete it.
                            </p>
                        ) : (
                            <StudentMarksTable
                                assessmentId={assessmentId}
                                offeredCourseId={assessmentData.offeredCourse.id}
                                assessmentName={assessmentData.assessment.name}
                                type={assessmentData.assessment.type}
                                section={assessmentData.assessment.section}
                                maxMarks={Number(assessmentData.assessment.maxMarks)}
                                assessmentStatus={assessmentData.assessment.status}
                                students={assessmentData.students}
                                hasQuiz={
                                    assessmentData.assessment.type === "QUIZ" &&
                                    !!assessmentData.assessment.quiz &&
                                    assessmentData.assessment.quiz.status !== "DRAFT"
                                }
                            />
                        )}
                    </>
                )}
            </div>
        </main>
    );
}