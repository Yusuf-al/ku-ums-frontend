"use client";

import { useState } from "react";
import { BarChart3, CheckCircle2, ListPlus, Lock, Send } from "lucide-react";

import type { Quiz } from "@/types/quiz.types";
import { Button } from "@/components/ui/button";
import { useCloseQuiz, usePublishQuiz } from "@/hooks/quiz.hook";

import CreateQuizDialog, { EditQuizDialog } from "./create-quiz-dialog";
import ButtonLink from "@/components/shared/ButtonLink";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { formatStatus } from "@/lib/formatStatus";

interface Props {
    assessmentId: string;
    offeredCourseId: string;
    quiz?: Quiz | null;
}

const statusStyle: Record<string, string> = {
    DRAFT: "bg-amber-100 text-amber-800",
    PUBLISHED: "bg-emerald-100 text-emerald-800",
    CLOSED: "bg-slate-200 text-foreground",
};

export default function QuizPanel({
    assessmentId,
    offeredCourseId,
    quiz,
}: Props) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div>
                <h2 className="font-semibold text-foreground">Quiz</h2>
                <p className="text-sm text-muted-foreground">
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

    const publish = usePublishQuiz(quiz.id, assessmentId);
    const close = useCloseQuiz(quiz.id, assessmentId);
    const [confirmClose, setConfirmClose] = useState(false);

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[quiz.status]}`}
            >
                {formatStatus(quiz.status)}
            </span>

            <ButtonLink href={`/teacher/dashboard/quiz/${quiz.id}/questions`} variant="outline"><ListPlus />{quiz.status === "DRAFT" ? "Questions" : "View questions"}
                </ButtonLink>

            {quiz.status === "DRAFT" && <EditQuizDialog quiz={quiz} />}

            {quiz.status !== "DRAFT" && (
                <ButtonLink
                    href={`/teacher/dashboard/courses/assessment/${assessmentId}/question-summary`}
                    variant="outline"
                >
                    <BarChart3 />
                    Question summary
                </ButtonLink>
            )}

            {quiz.status === "DRAFT" && (
                <Button
                    onClick={() => publish.mutate()}
                    isDisabled={publish.isPending}
                >
                    <Send />
                    {publish.isPending ? "Publishing..." : "Publish"}
                </Button>
            )}

            {quiz.status !== "CLOSED" && (
                <Button
                    variant="outline"
                    onClick={() => setConfirmClose(true)}
                    isDisabled={close.isPending}
                >
                    <Lock />
                    {close.isPending ? "Closing..." : "Close"}
                </Button>
            )}

            {quiz.status === "CLOSED" && (
                <span className="flex items-center text-sm text-muted-foreground">
                    <CheckCircle2 className="mr-1 h-4 w-4" />
                    Closed
                </span>
            )}

            <ConfirmSubmitDialog
                open={confirmClose}
                onOpenChange={setConfirmClose}
                onConfirm={() =>
                    close.mutate(undefined, { onSuccess: () => setConfirmClose(false) })
                }
                isLoading={close.isPending}
                title="Close this quiz?"
                description="Students can no longer take it, and those who are still writing get the marks of their saved answers. Students can then see their own answers and the correct ones. A closed quiz cannot be opened again."
                confirmText="Close quiz"
            />
        </div>
    );
}