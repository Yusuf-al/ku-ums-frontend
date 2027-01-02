"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    CalendarDays,
    Clock3,
    ArrowRight,
    CheckCircle2,
    FileSearch,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ButtonLink from "@/components/shared/ButtonLink";
import { IStudentAssessment } from "@/types/assesment.types";
import { getSectionLabel } from "@/lib/assesment.utils";
import { formatLabel } from "@/lib/teacher-dashboard.utils";
import { formatDateTime } from "@/lib/formateDate";

// --------------------------------------------------
// Styles
// --------------------------------------------------

const STATUS_STYLES: Record<string, string> = {
    PLANNED: "bg-secondary text-primary ring-primary/20",
    IN_PROGRESS: "bg-amber-50 text-amber-700 ring-amber-600/20",
    COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    CANCELLED: "bg-red-50 text-red-700 ring-red-600/20",
};

const TYPE_STYLES: Record<string, string> = {
    QUIZ: "bg-violet-50 text-violet-700",
    ASSIGNMENT: "bg-orange-50 text-orange-700",
    PRESENTATION: "bg-secondary text-primary",
    CONTINUOUS_ASSESSMENT: "bg-indigo-50 text-indigo-700",
    VIVA: "bg-pink-50 text-pink-700",
};


interface AssessmentCardProps {
    assessment: IStudentAssessment;
}

export default function AssessmentCard({
    assessment,
}: AssessmentCardProps) {
    const router = useRouter();

    const [currentTime, setCurrentTime] = useState<number | null>(null);

    // Update current time every 30 seconds
    useEffect(() => {
        const updateTime = () => setCurrentTime(Date.now());

        updateTime();

        const interval = setInterval(updateTime, 30_000);

        return () => clearInterval(interval);
    }, []);


    const isQuiz = assessment.type === "QUIZ";

    const startAt = assessment.quiz?.startAt;
    const endAt = assessment.quiz?.endAt;

    const startTime = startAt ? new Date(startAt).getTime() : NaN;
    const endTime = endAt ? new Date(endAt).getTime() : NaN;

    const hasValidSchedule =
        Number.isFinite(startTime) &&
        Number.isFinite(endTime) &&
        startTime <= endTime;

    const isAvailable =
        isQuiz &&
        currentTime !== null &&
        hasValidSchedule &&
        currentTime >= startTime &&
        currentTime <= endTime &&
        assessment.quiz?.status !== "CLOSED";

    const isUpcoming =
        isQuiz &&
        currentTime !== null &&
        hasValidSchedule &&
        currentTime < startTime &&
        assessment.quiz?.status !== "CLOSED";

    const isClosed =
        isQuiz &&
        currentTime !== null &&
        hasValidSchedule &&
        (currentTime > endTime || assessment.quiz?.status === "CLOSED");


    const course = assessment.offeredCourse?.course;

    const courseTitle = course?.title || "Course title unavailable";
    const courseCode = course?.courseCode || "N/A";


    const handleAttemptQuiz = () => {
        if (!isAvailable || !assessment.quiz) return;

        router.push(`/quiz-portal/${assessment.quiz.id}`);
    };

    return (
        <Card className="gap-0 py-0 transition-shadow hover:border-primary/30 hover:shadow-md">
            <CardContent className="p-4 sm:px-5 sm:py-4">
                {/* Main Information Row */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.2fr_0.65fr_auto] lg:items-center lg:gap-5">

                    {/* Course Title */}
                    <div className="min-w-0">
                        <p className="mb-1 text-xs font-medium text-muted-foreground">
                            Course Title
                        </p>

                        <p
                            className="truncate text-sm font-semibold text-foreground"
                            title={courseTitle}
                        >
                            {courseTitle}
                        </p>
                    </div>

                    {/* Course Code */}
                    <div className="min-w-0">
                        <p className="mb-1 text-xs font-medium text-muted-foreground">
                            Course Code
                        </p>

                        <p className="text-sm font-semibold text-foreground">
                            {courseCode}
                        </p>
                    </div>

                    {/* Assessment */}
                    <div className="min-w-0">
                        <p className="mb-1 text-xs font-medium text-muted-foreground">
                            Assessment
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                            <p
                                className="truncate text-sm font-semibold text-foreground"
                                title={assessment.name}
                            >
                                {assessment.name}
                            </p>

                            <span
                                className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-semibold ${TYPE_STYLES[assessment.type] ||
                                    "bg-muted text-muted-foreground"
                                    }`}
                            >
                                {formatLabel(assessment.type)}
                            </span>
                        </div>
                    </div>

                    {/* Maximum Marks */}
                    <div>
                        <p className="mb-1 text-xs font-medium text-muted-foreground">
                            Max Marks
                        </p>

                        <p className="text-sm font-bold text-secondary-foreground">
                            {assessment.maxMarks}
                        </p>
                    </div>

                    {/* Status */}
                    <div className="flex items-center lg:justify-end">
                        <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[assessment.status] ||
                                "bg-muted text-muted-foreground ring-slate-500/20"
                                }`}
                        >
                            {formatLabel(assessment.status)}
                        </span>
                    </div>
                </div>

                {/* Bottom Information Row */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">

                    {/* Assessment Details */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                        <span>
                            Section:{" "}
                            <span className="font-semibold text-foreground">
                                {getSectionLabel(assessment.type, assessment.section)}
                            </span>
                        </span>

                        <span>
                            {assessment.isRequired ? (
                                <span className="flex items-center gap-1 text-emerald-700">
                                    <CheckCircle2 size={13} />
                                    Required
                                </span>
                            ) : (
                                <span className="text-muted-foreground">Optional</span>
                            )}
                        </span>
                    </div>

                    {/* Quiz Schedule and Attempt Button */}
                    {isQuiz && (
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Schedule */}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                    <CalendarDays size={13} />
                                    {startAt ? formatDateTime(startAt) : "Not set"}
                                </span>

                                <span className="flex items-center gap-1">
                                    <Clock3 size={13} />
                                    {endAt ? formatDateTime(endAt) : "Not set"}
                                </span>
                            </div>

                            {/* Attempt Button - Only when available */}
                            {isAvailable && (
                                <Button
                                    size="sm"
                                    onClick={handleAttemptQuiz}
                                >
                                    Attempt quiz
                                    <ArrowRight />
                                </Button>
                            )}

                            {assessment.quiz?.canSeeAnswers && (
                                <ButtonLink
                                    size="sm"
                                    variant="outline"
                                    href={`/quiz-portal/${assessment.quiz.id}/answers`}
                                >
                                    <FileSearch />
                                    View my answers
                                </ButtonLink>
                            )}

                            {/* Upcoming / Closed Information */}
                            {!isAvailable && !assessment.quiz?.canSeeAnswers && (
                                <span className="text-xs font-medium text-muted-foreground/70">
                                    {isUpcoming
                                        ? "Quiz not started yet"
                                        : isClosed
                                            ? "Quiz period ended"
                                            : currentTime === null
                                                ? "Checking availability..."
                                                : "Schedule unavailable"}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
