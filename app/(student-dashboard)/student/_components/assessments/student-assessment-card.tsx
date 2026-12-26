"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    CalendarDays,
    Clock3,
    ArrowRight,
    CheckCircle2,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IStudentAssessment } from "@/types/assesment.types";
import { getSectionLabel } from "@/lib/assesment.utils";
import { formatLabel } from "@/lib/teacher-dashboard.utils";
import { formatDate } from "@/lib/formateDate";

// --------------------------------------------------
// Styles
// --------------------------------------------------

const STATUS_STYLES: Record<string, string> = {
    PLANNED: "bg-sky-50 text-sky-700 ring-sky-600/20",
    IN_PROGRESS: "bg-amber-50 text-amber-700 ring-amber-600/20",
    COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    CANCELLED: "bg-red-50 text-red-700 ring-red-600/20",
};

const TYPE_STYLES: Record<string, string> = {
    QUIZ: "bg-violet-50 text-violet-700",
    ASSIGNMENT: "bg-orange-50 text-orange-700",
    PRESENTATION: "bg-cyan-50 text-cyan-700",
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
        currentTime <= endTime;

    const isUpcoming =
        isQuiz &&
        currentTime !== null &&
        hasValidSchedule &&
        currentTime < startTime;

    const isClosed =
        isQuiz &&
        currentTime !== null &&
        hasValidSchedule &&
        currentTime > endTime;


    const course = assessment.offeredCourse?.course;

    const courseTitle = course?.title || "Course title unavailable";
    const courseCode = course?.courseCode || "N/A";


    const handleAttemptQuiz = () => {
        if (!isAvailable) return;

        router.push(`/quiz-portal/${assessment.id}`);
    };

    return (
        <Card className="overflow-hidden rounded-xl border-slate-200 bg-white shadow-sm transition-all hover:border-sky-200 hover:shadow-md">
            <CardContent className="p-4 sm:px-5 sm:py-4">
                {/* Main Information Row */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.2fr_0.65fr_auto] lg:items-center lg:gap-5">

                    {/* Course Title */}
                    <div className="min-w-0">
                        <p className="mb-1 text-xs font-medium text-slate-500">
                            Course Title
                        </p>

                        <p
                            className="truncate text-sm font-semibold text-slate-800"
                            title={courseTitle}
                        >
                            {courseTitle}
                        </p>
                    </div>

                    {/* Course Code */}
                    <div className="min-w-0">
                        <p className="mb-1 text-xs font-medium text-slate-500">
                            Course Code
                        </p>

                        <p className="text-sm font-semibold text-slate-700">
                            {courseCode}
                        </p>
                    </div>

                    {/* Assessment */}
                    <div className="min-w-0">
                        <p className="mb-1 text-xs font-medium text-slate-500">
                            Assessment
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                            <p
                                className="truncate text-sm font-semibold text-slate-800"
                                title={assessment.name}
                            >
                                {assessment.name}
                            </p>

                            <span
                                className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${TYPE_STYLES[assessment.type] ||
                                    "bg-slate-100 text-slate-600"
                                    }`}
                            >
                                {formatLabel(assessment.type)}
                            </span>
                        </div>
                    </div>

                    {/* Maximum Marks */}
                    <div>
                        <p className="mb-1 text-xs font-medium text-slate-500">
                            Max Marks
                        </p>

                        <p className="text-sm font-bold text-[#075477]">
                            {assessment.maxMarks}
                        </p>
                    </div>

                    {/* Status */}
                    <div className="flex items-center lg:justify-end">
                        <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[assessment.status] ||
                                "bg-slate-100 text-slate-600 ring-slate-500/20"
                                }`}
                        >
                            {formatLabel(assessment.status)}
                        </span>
                    </div>
                </div>

                {/* Bottom Information Row */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">

                    {/* Assessment Details */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span>
                            Section:{" "}
                            <span className="font-semibold text-slate-700">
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
                                <span className="text-slate-500">Optional</span>
                            )}
                        </span>
                    </div>

                    {/* Quiz Schedule and Attempt Button */}
                    {isQuiz && (
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Schedule */}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                                <span className="flex items-center gap-1">
                                    <CalendarDays size={13} />
                                    {formatDate(startAt)}
                                </span>

                                <span className="flex items-center gap-1">
                                    <Clock3 size={13} />
                                    {formatDate(endAt)}
                                </span>
                            </div>

                            {/* Attempt Button - Only when available */}
                            {isAvailable && (
                                <Button
                                    size="sm"
                                    onClick={handleAttemptQuiz}
                                    className="h-8 gap-2 bg-[#00AEEF] px-3 text-xs font-medium text-white hover:bg-[#0088C2]"
                                >
                                    Attempt Quiz
                                    <ArrowRight size={14} />
                                </Button>
                            )}

                            {/* Upcoming / Closed Information */}
                            {!isAvailable && (
                                <span className="text-xs font-medium text-slate-400">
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
