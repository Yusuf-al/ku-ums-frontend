"use client";

import { FileSearch } from "lucide-react";

import BackButton from "@/components/shared/BackButton";
import AnswerSheet from "@/components/shared/quiz-answers/AnswerSheet";
import { AnswersError, AnswersLoading } from "@/components/shared/quiz-answers/AnswerStates";
import { useStudentAnswers } from "@/hooks/quiz-answers.hook";

interface Props {
    assessmentId: string;
    studentId: string;
}

export default function StudentAnswersView({ assessmentId, studentId }: Props) {
    const { data, isPending, error, refetch } = useStudentAnswers(assessmentId, studentId);
    const sheet = data?.data;

    return (
        <main className="space-y-5">
            <BackButton href={`/teacher/dashboard/courses/assessment/${assessmentId}`}>
                Back to marks
            </BackButton>

            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-secondary p-2.5 text-primary">
                    <FileSearch className="size-5" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        {sheet ? sheet.student.name : "Student answers"}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {sheet
                            ? `${sheet.student.uid} · ${sheet.quiz.title}`
                            : "Submitted quiz answers"}
                    </p>
                </div>
            </div>

            {isPending && <AnswersLoading />}
            {error && <AnswersError message={error.message} onRetry={() => void refetch()} />}
            {sheet && <AnswerSheet data={sheet} answerLabel="Student's answer" />}
        </main>
    );
}
