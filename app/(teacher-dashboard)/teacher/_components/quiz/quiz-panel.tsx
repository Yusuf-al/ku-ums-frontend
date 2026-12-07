"use client";

import Link from "next/link";
import { CheckCircle2, ListPlus, Lock, Send } from "lucide-react";

import type { Quiz } from "@/types/quiz.types";
import { Button } from "@/components/ui/button";
import { useCloseQuiz, usePublishQuiz } from "@/hooks/quiz.hook";

import CreateQuizDialog from "./create-quiz-dialog";

interface Props {
    assessmentId: string;
    offeredCourseId: string;
    quiz?: Quiz | null;
}

const statusStyle: Record<string, string> = {
    DRAFT: "bg-amber-100 text-amber-800",
    PUBLISHED: "bg-emerald-100 text-emerald-800",
    CLOSED: "bg-slate-200 text-slate-700",
};

export default function QuizPanel({
    assessmentId,
    offeredCourseId,
    quiz,
}: Props) {
    console.log("Quiz Panel", quiz)
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div>
                <h2 className="font-semibold text-slate-900">Quiz</h2>
                <p className="text-sm text-slate-500">
                    {quiz
                        ? quiz.title
                        : "No quiz has been created for this assessment yet."}
                </p>
            </div>

            {!quiz ? (
                <CreateQuizDialog
                    offeredCourseId={offeredCourseId}
                    assessmentId={assessmentId}
                />
            ) : (
                <QuizActions quiz={quiz} assessmentId={assessmentId} />
            )}
        </div>
    );
}

function QuizActions({
    quiz,
    assessmentId,
}: {
    quiz: Quiz;
    assessmentId: string;
}) {

    console.log(quiz)
    const publish = usePublishQuiz(quiz.id, assessmentId);
    const close = useCloseQuiz(quiz.id, assessmentId);

    return (
        <div className="flex items-center gap-2">
            <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[quiz.status]}`}
            >
                {quiz.status}
            </span>

            <Button variant="outline" className="rounded-lg">
                <Link href={`/teacher/dashboard/quiz/${quiz.id}/questions`} className="flex justify-content">
                    <ListPlus className="mr-2 h-4 w-4" />
                    Create Questions
                </Link>
            </Button>

            {quiz.status === "DRAFT" && (
                <Button
                    className="rounded-lg"
                    onClick={() => publish.mutate()}
                    isDisabled={publish.isPending}
                >
                    <Send className="mr-2 h-4 w-4" />
                    {publish.isPending ? "Publishing..." : "Publish"}
                </Button>
            )}

            {quiz.status !== "CLOSED" && (
                <Button
                    variant="outline"
                    className="rounded-lg"
                    onClick={() => close.mutate()}
                    isDisabled={close.isPending}
                >
                    <Lock className="mr-2 h-4 w-4" />
                    {close.isPending ? "Closing..." : "Close"}
                </Button>
            )}

            {quiz.status === "CLOSED" && (
                <span className="flex items-center text-sm text-slate-500">
                    <CheckCircle2 className="mr-1 h-4 w-4" />
                    Closed
                </span>
            )}
        </div>
    );
}