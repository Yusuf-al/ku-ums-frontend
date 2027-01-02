"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ListChecks, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useQuizWithQuestions } from "@/hooks/quiz.hook";

import { EditQuizDialog } from "./create-quiz-dialog";
import QuestionBuilder from "./question-builder";
import QuestionCard from "./question-card";
import BackButton from "@/components/shared/BackButton";

export default function QuizQuestionsView({ quizId }: { quizId: string }) {
    const router = useRouter();
    const [isAdding, setIsAdding] = useState(false);
    const { data, isPending, isError, refetch } = useQuizWithQuestions(quizId);

    const quiz = data?.data;
    const questions = [...(quiz?.questions ?? [])].sort(
        (a, b) => a.displayOrder - b.displayOrder,
    );
    const totalMarks = questions.reduce((s, q) => s + Number(q.marks), 0);
    const isDraft = quiz?.status === "DRAFT";

    return (
        <main>
            <div className="space-y-5">
                {/* Page heading */}
                <BackButton onClick={() => router.back()} />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-secondary p-2.5 text-primary">
                            <ListChecks className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                Quiz questions
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {quiz ? quiz.title : "Create and manage quiz questions"}
                            </p>
                        </div>
                    </div>

                    {quiz && isDraft && <EditQuizDialog quiz={quiz} />}
                </div>

                {/* Loading */}
                {isPending && (
                    <div className="space-y-4">
                        <div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
                        <div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 font-semibold text-foreground">
                            Failed to load quiz
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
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
                                <div className="rounded-xl border border-dashed border-border bg-card py-12 text-center text-sm text-muted-foreground">
                                    No questions were added to this quiz.
                                </div>
                            )
                        ) : (
                            <>
                                <p className="text-sm text-muted-foreground">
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

                                {isDraft &&
                                    (isAdding ? (
                                        <QuestionBuilder
                                            quizId={quizId}
                                            lastOrder={questions[questions.length - 1].displayOrder}
                                            onDone={() => setIsAdding(false)}
                                        />
                                    ) : (
                                        <Button variant="outline" onClick={() => setIsAdding(true)}>
                                            <Plus />
                                            Add more questions
                                        </Button>
                                    ))}
                            </>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}