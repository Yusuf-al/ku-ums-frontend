"use client";

import Link from "next/link";
import { AlertCircle, ArrowLeft, ClipboardList } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCourseAssessmentData } from "@/hooks/ca.hook";

import AssessmentInfoCard from "./assessment-info-card";
import StudentMarksTable from "./student-marks-table";
import QuizPanel from "../quiz/quiz-panel";
import CalculateAttendancePanel from "./calculate-attendance-panel";

interface Props {
    assessmentId: string;
}

export default function AssessmentView({ assessmentId }: Props) {
    const { data, isPending, isError, refetch } =
        useCourseAssessmentData(assessmentId);

    const assessmentData = data?.data;
    console.log(assessmentData)

    return (
        <main className="min-h-screen bg-slate-50/70">
            <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">
                {/* Page heading */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-cyan-100 p-2.5 text-cyan-800">
                            <ClipboardList className="h-5 w-5" />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold text-slate-900">Assessment</h1>
                            <p className="text-sm text-slate-500">
                                Assessment details and student marks
                            </p>
                        </div>
                    </div>

                    {assessmentData && (
                        <Button variant="outline" className="rounded-lg">
                            <Link
                                href={`/teacher/dashboard/courses/${assessmentData.offeredCourse.id}`}
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to course
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Loading */}
                {isPending && (
                    <div className="space-y-5">
                        <div className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-900">
                            Failed to load assessment
                        </h3>

                        <p className="mt-1 max-w-sm text-sm text-slate-500">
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

                        {assessmentData.assessment.type === "ATTENDANCE" && (
                            <CalculateAttendancePanel
                                assessmentId={assessmentData.assessment.id}
                                offeredCourseId={assessmentData.offeredCourse.id}
                                maxMarks={Number(assessmentData.assessment.maxMarks)}
                                assessmentStatus={assessmentData.assessment.status}
                                students={assessmentData.students}
                            />
                        )}

                        <StudentMarksTable
                            assessmentId={assessmentId}
                            assessmentName={assessmentData.assessment.name}
                            type={assessmentData.assessment.type}
                            section={assessmentData.assessment.section}
                            maxMarks={Number(assessmentData.assessment.maxMarks)}
                            assessmentStatus={assessmentData.assessment.status}
                            students={assessmentData.students}
                        />
                    </>
                )}
            </div>
        </main>
    );
}