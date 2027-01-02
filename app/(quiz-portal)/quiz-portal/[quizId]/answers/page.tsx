"use client";

import { useParams } from "next/navigation";

import BackButton from "@/components/shared/BackButton";
import AnswerSheet from "@/components/shared/quiz-answers/AnswerSheet";
import { AnswersError, AnswersLoading } from "@/components/shared/quiz-answers/AnswerStates";
import { useMyAnswers } from "@/hooks/quiz-answers.hook";

export default function MyAnswersPage() {
    const { quizId } = useParams<{ quizId: string }>();
    const { data, isPending, error, refetch } = useMyAnswers(quizId);
    const sheet = data?.data;

    return (
        <div className="mx-auto w-full max-w-5xl space-y-5">
            <BackButton href="/quiz-portal">Back to quiz portal</BackButton>

            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    {sheet?.quiz.title ?? "My answers"}
                </h1>
                <p className="text-sm text-muted-foreground">
                    Your answers and the correct ones
                </p>
            </div>

            {isPending && <AnswersLoading />}
            {error && <AnswersError message={error.message} onRetry={() => void refetch()} />}
            {sheet && <AnswerSheet data={sheet} answerLabel="Your answer" />}
        </div>
    );
}
