"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    BookOpen,
    CalendarClock,
    ClipboardList,
    Clock3,
    RefreshCw,
} from "lucide-react";



import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IStudentAssessment } from "@/types/assesment.types";
import { getSectionLabel } from "@/lib/assesment.utils";
import { formatDate } from "@/lib/formateDate";
import { useStudentAssessments } from "@/hooks/use-student";



function getStatusStyle(status: string) {
    switch (status) {
        case "IN_PROGRESS":
            return "border-blue-200 bg-blue-50 text-blue-700";
        case "COMPLETED":
            return "border-emerald-200 bg-emerald-50 text-emerald-700";
        case "PLANNED":
            return "border-amber-200 bg-amber-50 text-amber-700";
        default:
            return "border-slate-200 bg-slate-50 text-slate-700";
    }
}

function getQuizAvailability(
    quiz: IStudentAssessment["quiz"],
    now: number,
) {
    if (!quiz) {
        return "Schedule unavailable";
    }

    const startAt = new Date(quiz.startAt).getTime();
    const endAt = new Date(quiz.endAt).getTime();

    if (!Number.isFinite(startAt) || !Number.isFinite(endAt)) {
        return "Schedule unavailable";
    }

    if (now < startAt) {
        return "Upcoming";
    }

    if (now > endAt) {
        return "Closed";
    }

    return "Available now";
}

function QuizCard({
    assessment,
    now,
}: {
    assessment: IStudentAssessment;
    now: number;
}) {
    const quiz = assessment.quiz;
    const availability = getQuizAvailability(quiz, now);
    const isAvailable = availability === "Available now";

    return (
        <Card className="group h-full overflow-hidden border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#00AEEF]/40 hover:shadow-md">
            <div className="h-1.5 bg-gradient-to-r from-[#00AEEF] to-[#F58220]" />

            <CardContent className="flex h-full flex-col gap-5 p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#00AEEF]/10 text-[#00AEEF]">
                        <ClipboardList className="size-5" />
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                        <Badge className="border-0 bg-purple-50 text-purple-700">
                            Quiz
                        </Badge>

                        <Badge
                            variant="outline"
                            className={getStatusStyle(assessment.status)}
                        >
                            {assessment.status.replaceAll("_", " ")}
                        </Badge>
                    </div>
                </div>

                <div>
                    <h2 className="line-clamp-2 text-lg font-semibold text-[#17364D] transition-colors group-hover:text-[#007FAE]">
                        {assessment.name}
                    </h2>

                    <div className="mt-3 flex items-center gap-2 text-sm font-medium text-[#007FAE]">
                        <BookOpen className="size-4 shrink-0" />
                        {assessment.offeredCourse.course.courseCode}
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {assessment.offeredCourse.course.title}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium text-slate-500">
                            Maximum Marks
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#17364D]">
                            {assessment.maxMarks}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium text-slate-500">
                            Section
                        </p>
                        <p className="mt-1 text-base font-bold text-[#17364D]">
                            {getSectionLabel(assessment.type, assessment.section)}
                        </p>
                    </div>
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-sm">
                        <CalendarClock className="size-4 shrink-0 text-[#F58220]" />
                        <span
                            className={
                                isAvailable
                                    ? "font-semibold text-emerald-700"
                                    : "font-medium text-slate-600"
                            }
                        >
                            {availability}
                        </span>
                    </div>

                    {quiz && (
                        <div className="space-y-1 text-xs text-slate-500">
                            <p>
                                <span className="font-medium text-slate-700">Starts:</span>{" "}
                                {formatDate(quiz.startAt)}
                            </p>
                            <p>
                                <span className="font-medium text-slate-700">Ends:</span>{" "}
                                {formatDate(quiz.endAt)}
                            </p>
                        </div>
                    )}
                </div>

                <div className="mt-auto">
                    {isAvailable ? (
                        <Button
                            className="w-full bg-[#F58220] text-white hover:bg-[#df7015]"
                        >
                            <Link href={`/quiz-portal/${assessment.quiz?.id}`} className="flex justify-between">
                                <span>
                                    Attempt Quiz
                                </span>
                                <ArrowRight className="ml-2 size-4" />
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            isDisabled
                            className="w-full"
                            variant="outline"
                        >
                            {availability === "Upcoming"
                                ? "Not Started"
                                : availability === "Closed"
                                    ? "Quiz Closed"
                                    : "Unavailable"}
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

export default function QuizPortalPage() {
    const { data, isPending, isError, refetch } =
        useStudentAssessments();

    console.log(data)

    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        setNow(Date.now());

        const intervalId = window.setInterval(() => {
            setNow(Date.now());
        }, 30_000);

        return () => window.clearInterval(intervalId);
    }, []);

    const quizzes = useMemo(() => {
        const assessments: IStudentAssessment[] = data?.data ?? [];

        return assessments.filter(
            (assessment) => assessment.type === "QUIZ",
        );
    }, [data]);

    const availableCount =
        now === null
            ? 0
            : quizzes.filter(
                (quiz) =>
                    getQuizAvailability(quiz.quiz, now) === "Available now",
            ).length;

    if (isPending) {
        return (
            <div className="space-y-6">
                <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-80 animate-pulse rounded-2xl bg-slate-200"
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <h1 className="text-xl font-semibold text-red-700">
                    Could not load quizzes
                </h1>
                <p className="mt-2 max-w-md text-sm text-red-600">
                    There was a problem retrieving your quiz list.
                </p>
                <Button
                    onClick={() => refetch()}
                    className="mt-5 bg-[#007FAE] hover:bg-[#17364D]"
                >
                    <RefreshCw className="mr-2 size-4" />
                    Try Again
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#17364D] to-[#00AEEF] p-6 text-white shadow-sm sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-20 right-32 size-56 rounded-full bg-white/10" />

                <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-white/15">
                            <ClipboardList className="size-6" />
                        </div>

                        <h1 className="text-2xl font-bold sm:text-3xl">
                            Student Quiz Portal
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                            View your quizzes, check their availability windows,
                            and open an attempt when a quiz is available.
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                        <p className="text-sm text-white/80">Available now</p>
                        <p className="mt-1 text-2xl font-bold">
                            {availableCount} / {quizzes.length}
                        </p>
                    </div>
                </div>
            </section>

            <section className="space-y-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-[#17364D] sm:text-2xl">
                            Your Quizzes
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Quizzes assigned to your registered courses.
                        </p>
                    </div>

                    <p className="text-sm text-slate-500">
                        {quizzes.length} {quizzes.length === 1 ? "quiz" : "quizzes"}
                    </p>
                </div>

                {quizzes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#00AEEF]/10 text-[#00AEEF]">
                            <ClipboardList className="size-8" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold text-[#17364D]">
                            No quizzes available
                        </h3>
                        <p className="mt-2 max-w-sm text-sm text-slate-500">
                            Your assigned quizzes will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {now !== null &&
                            quizzes.map((quiz) => (
                                <QuizCard
                                    key={quiz.id}
                                    assessment={quiz}
                                    now={now}
                                />
                            ))}
                    </div>
                )}
            </section>
        </div>
    );
}