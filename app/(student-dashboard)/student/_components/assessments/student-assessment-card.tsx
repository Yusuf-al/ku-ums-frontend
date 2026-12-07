"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileText,
    GraduationCap,
    ListChecks,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IStudentAssessment } from "@/types/assesment.types";



interface AssessmentCardProps {
    assessment: IStudentAssessment;
}

function isQuizAvailable(assessment: IStudentAssessment, now: number) {
    if (assessment.type !== "QUIZ" || !assessment.quiz) {
        return false;
    }

    const startAt = new Date(assessment.quiz.startAt).getTime();
    const endAt = new Date(assessment.quiz.endAt).getTime();

    return (
        Number.isFinite(startAt) &&
        Number.isFinite(endAt) &&
        now >= startAt &&
        now <= endAt
    );
}

function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(date));
}

function getStatusStyle(status: string) {
    switch (status) {
        case "IN_PROGRESS":
            return "border-blue-200 bg-blue-50 text-blue-700";
        case "COMPLETED":
            return "border-emerald-200 bg-emerald-50 text-emerald-700";
        case "PLANNED":
            return "border-amber-200 bg-amber-50 text-amber-700";
        case "CANCELLED":
            return "border-red-200 bg-red-50 text-red-700";
        default:
            return "border-slate-200 bg-slate-50 text-slate-700";
    }
}

function getTypeStyle(type: string) {
    switch (type) {
        case "QUIZ":
            return "bg-purple-50 text-purple-700";
        case "ASSIGNMENT":
            return "bg-orange-50 text-orange-700";
        case "PRESENTATION":
            return "bg-cyan-50 text-cyan-700";
        case "CONTINUOUS_ASSESSMENT":
            return "bg-indigo-50 text-indigo-700";
        default:
            return "bg-slate-100 text-slate-700";
    }
}

export default function AssessmentCard({
    assessment,
}: AssessmentCardProps) {
    const router = useRouter();
    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        setNow(Date.now());

        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 30_000);

        return () => window.clearInterval(interval);
    }, []);

    const isQuiz = assessment.type === "QUIZ";
    const canAttemptQuiz =
        now !== null && isQuizAvailable(assessment, now);

    const startAt = assessment.quiz?.startAt;
    const endAt = assessment.quiz?.endAt;

    const handleAttemptQuiz = () => {
        if (!canAttemptQuiz) return;

        // Update this route if your quiz attempt route is different.
        router.push(
            `/quiz-portal/${assessment.quiz?.id}`,
        );
    };

    return (
        <Card className="group h-full overflow-hidden border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#00AEEF]/40 hover:shadow-lg">
            <div className="h-1.5 bg-gradient-to-r from-[#00AEEF] to-[#F58220]" />

            <CardContent className="flex h-full flex-col gap-5 p-5 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#00AEEF]/10 text-[#00AEEF]">
                        {isQuiz ? (
                            <ListChecks className="size-5" />
                        ) : (
                            <ClipboardIcon />
                        )}
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                        <Badge className={`border-0 ${getTypeStyle(assessment.type)}`}>
                            {assessment.type.replaceAll("_", " ")}
                        </Badge>

                        <Badge
                            variant="outline"
                            className={getStatusStyle(assessment.status)}
                        >
                            {assessment.status.replaceAll("_", " ")}
                        </Badge>
                    </div>
                </div>

                {/* Assessment information */}
                <div>
                    <h3 className="line-clamp-2 text-lg font-semibold text-slate-800 transition-colors group-hover:text-[#00AEEF]">
                        {assessment.name}
                    </h3>

                    <div className="mt-3 flex items-center gap-2 text-sm font-medium text-[#00AEEF]">
                        <BookOpen className="size-4 shrink-0" />
                        {assessment.offeredCourse.course.courseCode}
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {assessment.offeredCourse.course.title}
                    </p>
                </div>

                {/* Marks and weight */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium text-slate-500">
                            Maximum Marks
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-800">
                            {assessment.maxMarks}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium text-slate-500">
                            Weight
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-800">
                            {assessment.weightPercentage}%
                        </p>
                    </div>
                </div>

                {/* Required and quiz schedule */}
                <div className="space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                            <GraduationCap className="size-4 text-[#F58220]" />
                            <span>Assessment requirement</span>
                        </div>

                        <span
                            className={`text-xs font-semibold ${assessment.isRequired
                                ? "text-[#007FAE]"
                                : "text-slate-500"
                                }`}
                        >
                            {assessment.isRequired ? "Required" : "Optional"}
                        </span>
                    </div>

                    {isQuiz && startAt && endAt && (
                        <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
                            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                                <CalendarDays className="size-4 text-[#00AEEF]" />
                                Quiz Schedule
                            </div>

                            <div className="space-y-1.5 text-xs text-slate-500">
                                <p>
                                    <span className="font-medium text-slate-700">
                                        Starts:
                                    </span>{" "}
                                    {formatDate(startAt)}
                                </p>

                                <p>
                                    <span className="font-medium text-slate-700">
                                        Ends:
                                    </span>{" "}
                                    {formatDate(endAt)}
                                </p>
                            </div>

                            {now !== null && (
                                <div className="flex items-center gap-2 border-t border-slate-200 pt-2 text-xs font-medium">
                                    {canAttemptQuiz ? (
                                        <>
                                            <CheckCircle2 className="size-4 text-emerald-600" />
                                            <span className="text-emerald-700">
                                                Quiz is available
                                            </span>
                                        </>
                                    ) : now < new Date(startAt).getTime() ? (
                                        <>
                                            <Clock3 className="size-4 text-amber-600" />
                                            <span className="text-amber-700">
                                                Quiz has not started yet
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <Clock3 className="size-4 text-slate-500" />
                                            <span className="text-slate-500">
                                                Quiz period has ended
                                            </span>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Quiz action - only during the valid quiz window */}
                {isQuiz && canAttemptQuiz && (
                    <Button
                        type="button"
                        onClick={handleAttemptQuiz}
                        className="mt-auto w-full bg-[#F58220] text-white hover:bg-[#df7015]"
                    >
                        Attempt Quiz
                        <ArrowRight className="ml-2 size-4" />
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}

function ClipboardIcon() {
    return <FileText className="size-5" />;
}