"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowRight,
    BookOpen,
    CalendarClock,
    CheckCircle2,
    Clock3,
    FileText,
    ListChecks,
    RefreshCw,
} from "lucide-react";



import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    useStartQuizAttempt,
    useStudentQuiz,
} from "@/hooks/quiz-attempt.hooks";
import { formatDateTime } from "@/lib/formateDate";
import BackButton from "@/components/shared/BackButton";



function formatDuration(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours && remainingMinutes) {
        return `${hours} hr ${remainingMinutes} min`;
    }

    if (hours) {
        return `${hours} hr`;
    }

    return `${remainingMinutes} min`;
}

export default function StudentQuizSummaryPage() {
    const params = useParams<{ quizId: string }>();
    const quizId = params.quizId;

    const router = useRouter();
    const { data, isPending, isError, error, refetch } = useStudentQuiz(quizId);

    // Starting the attempt (hooks must stay above the early returns below)
    const startAttempt = useStartQuizAttempt();
    const [startError, setStartError] = useState<string | null>(null);

    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        setNow(Date.now());

        const intervalId = window.setInterval(() => {
            setNow(Date.now());
        }, 30_000);

        return () => window.clearInterval(intervalId);
    }, []);

    const quiz = data?.data;

    const totalQuestions = quiz?.questions.length ?? 0;

    const totalMarks =
        quiz?.questions.reduce(
            (total: any, question: any) => total + Number(question.marks || 0),
            0,
        ) ?? 0;

    const startTime = quiz ? new Date(quiz.startAt).getTime() : 0;
    const endTime = quiz ? new Date(quiz.endAt).getTime() : 0;

    const isQuizAvailable =
        now !== null &&
        Number.isFinite(startTime) &&
        Number.isFinite(endTime) &&
        now >= startTime &&
        now <= endTime;

    // Start the attempt first, so problems (attempt limit reached, quiz closed...)
    // show here. Only go to the attempt page when it succeeded.
    const handleStartQuiz = () => {
        if (!isQuizAvailable || !quiz || startAttempt.isPending) return;

        setStartError(null);

        startAttempt.mutate(quiz.id, {
            onSuccess: () => router.push(`/quiz-portal/${quiz.id}/attempt`),
            onError: (e: any) =>
                setStartError(
                    e?.response?.data?.message ??
                    e?.data?.message ??
                    e?.message ??
                    "Could not start the quiz. Please try again.",
                ),
        });
    };

    const availabilityMessage = (() => {
        if (!quiz || now === null) return "Checking availability...";

        if (now < startTime) return "This quiz has not started yet.";

        if (now > endTime) return "The quiz availability period has ended.";

        return "This quiz is available to attempt.";
    })();

    if (isPending) {
        return (
            <div className="space-y-6">
                <div className="h-12 w-40 animate-pulse rounded-lg bg-slate-200" />
                <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-28 animate-pulse rounded-xl bg-slate-200"
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (isError || !quiz) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <h1 className="text-xl font-semibold text-red-700">
                    Unable to load quiz
                </h1>

                <p className="mt-2 max-w-md text-sm text-red-600">
                    {error?.message ||
                        "We could not retrieve the quiz details. Please try again."}
                </p>

                <Button
                    onClick={() => refetch()}
                    className="mt-5"
                >
                    <RefreshCw />
                    Try again
                </Button>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6">
            {/* Back navigation */}
            <BackButton href="/quiz-portal">Back to quiz portal</BackButton>

            {/* Quiz header */}
            <section className="relative overflow-hidden rounded-xl bg-hero p-6 text-white shadow-sm sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-20 right-32 size-56 rounded-full bg-white/10" />

                <div className="relative z-10">
                    <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-white/15">
                        <BookOpen className="size-6" />
                    </div>

                    <p className="text-sm font-semibold text-white/75">
                        Quiz Summary
                    </p>

                    <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                        {quiz.title}
                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
                        {quiz.description || "Review the quiz details before starting."}
                    </p>
                </div>
            </section>

            {/* Summary statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card className="gap-0 py-0">
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <ListChecks className="size-6" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">Total Questions</p>
                            <p className="text-2xl font-bold text-foreground">
                                {totalQuestions}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="gap-0 py-0">
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-highlight">
                            <FileText className="size-6" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">Total Marks</p>
                            <p className="text-2xl font-bold text-foreground">
                                {totalMarks}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="gap-0 py-0">
                    <CardContent className="flex items-center gap-4 p-5">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Clock3 className="size-6" />
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">Duration</p>
                            <p className="text-2xl font-bold text-foreground">
                                {quiz.durationMinutes
                                    ? formatDuration(quiz.durationMinutes)
                                    : "Until quiz ends"}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Schedule */}
            <Card className="gap-0 py-0">
                <CardContent className="space-y-5 p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <CalendarClock className="size-5" />
                        </div>

                        <div>
                            <h2 className="font-semibold text-foreground">
                                Quiz Schedule
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Check the availability window before starting.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-border bg-muted/50 p-4">
                            <p className="text-xs font-medium text-muted-foreground">
                                Starts At
                            </p>
                            <p className="mt-2 text-sm font-semibold text-foreground">
                                {formatDateTime(quiz.startAt)}
                            </p>
                        </div>

                        <div className="rounded-xl border border-border bg-muted/50 p-4">
                            <p className="text-xs font-medium text-muted-foreground">
                                Ends At
                            </p>
                            <p className="mt-2 text-sm font-semibold text-foreground">
                                {formatDateTime(quiz.endAt)}
                            </p>
                        </div>
                    </div>

                    <div
                        className={`flex items-center gap-2 rounded-lg p-3 text-sm font-medium ${isQuizAvailable
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                            }`}
                    >
                        {isQuizAvailable ? (
                            <CheckCircle2 className="size-4 shrink-0" />
                        ) : (
                            <Clock3 className="size-4 shrink-0" />
                        )}

                        {availabilityMessage}
                    </div>
                </CardContent>
            </Card>

            {/* Instructions */}
            <Card className="gap-0 py-0">
                <CardContent className="space-y-3 p-5 sm:p-6">
                    <h2 className="font-semibold text-foreground">
                        Instructions
                    </h2>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                        {quiz.instructions?.trim() ||
                            "No additional instructions have been provided for this quiz."}
                    </p>

                    <div className="border-t border-border pt-3 text-sm text-muted-foreground">
                        Maximum attempts:{" "}
                        <span className="font-semibold text-foreground">
                            {quiz.maxAttempts}
                        </span>
                    </div>
                </CardContent>
            </Card>

            {/* Start quiz action */}
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                    <h2 className="font-semibold text-foreground">
                        Ready to begin?
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {isQuizAvailable
                            ? "Make sure you're ready before starting the quiz."
                            : availabilityMessage}
                    </p>
                </div>

                <div className="flex flex-col items-stretch gap-2 sm:items-end">
                    <Button
                        type="button"
                        onClick={handleStartQuiz}
                        isDisabled={!isQuizAvailable || startAttempt.isPending}
                        className="w-full sm:w-auto"
                    >
                        {startAttempt.isPending ? "Starting..." : "Start quiz"}
                        <ArrowRight />
                    </Button>

                    {startError && (
                        <p className="text-sm text-red-600">{startError}</p>
                    )}
                </div>
            </div>
        </div>
    );
}