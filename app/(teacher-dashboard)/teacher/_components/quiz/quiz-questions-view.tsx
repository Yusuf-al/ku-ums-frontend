"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ListChecks } from "lucide-react";

import { Button } from "@/components/ui/button";

import QuestionCard from "./question-card";
import QuestionBuilder from "./Question builder";
import { useQuizWithQuestions } from "@/hooks/quiz.hook";



export default function QuizQuestionsView({ quizId }: { quizId: string }) {
    const router = useRouter();
    const { data, isPending, isError, refetch } = useQuizWithQuestions(quizId);

    const quiz = data?.data;
    const questions = [...(quiz?.questions ?? [])].sort(
        (a, b) => a.displayOrder - b.displayOrder,
    );
    const totalMarks = questions.reduce((s, q) => s + Number(q.marks), 0);
    const isDraft = quiz?.status === "DRAFT";

    return (
        <main className="min-h-screen bg-slate-50/70">
            <div className="mx-auto w-full max-w-[1000px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">
                {/* Page heading */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-cyan-100 p-2.5 text-cyan-800">
                            <ListChecks className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-slate-900">
                                Quiz questions
                            </h1>
                            <p className="text-sm text-slate-500">
                                {quiz ? quiz.title : "Create and manage quiz questions"}
                            </p>
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        className="rounded-lg"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                </div>

                {/* Loading */}
                {isPending && (
                    <div className="space-y-4">
                        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 font-semibold text-slate-900">
                            Failed to load quiz
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-slate-500">
                            The quiz could not be loaded. It may not exist, or you may not
                            have access to it.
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

                {quiz && (
                    <>
                        {!isDraft && (
                            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                                This quiz is {quiz.status.toLowerCase()}, so questions can no
                                longer be edited.
                            </p>
                        )}

                        {questions.length === 0 ? (
                            isDraft ? (
                                <QuestionBuilder quizId={quizId} />
                            ) : (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
                                    No questions were added to this quiz.
                                </div>
                            )
                        ) : (
                            <>
                                <p className="text-sm text-slate-500">
                                    {questions.length} question
                                    {questions.length > 1 ? "s" : ""} · {totalMarks} total marks
                                </p>
                                <div className="space-y-4">
                                    {questions.map((q, i) => (
                                        <QuestionCard
                                            key={q.id}
                                            quizId={quizId}
                                            question={q}
                                            index={i}
                                            canEdit={isDraft}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}