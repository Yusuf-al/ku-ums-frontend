"use client";

import { useState } from "react";
import { BarChart3, CheckCircle2, UsersRound } from "lucide-react";

import BackButton from "@/components/shared/BackButton";
import {
    AnswersError,
    AnswersLoading,
    StatCard,
    optionLetter,
} from "@/components/shared/quiz-answers/AnswerStates";
import { useQuizSummary } from "@/hooks/quiz-answers.hook";
import type { QuestionSummary } from "@/types/quiz-answers.types";

const percent = (part: number, total: number) =>
    total ? Math.round((part / total) * 100) : 0;

/** The wrong options that most students picked. More than one when they are equal */
const commonMistakes = (question: QuestionSummary) => {
    const wrong = question.options
        .map((option, index) => ({ ...option, letter: optionLetter(index) }))
        .filter((option) => !option.isCorrect && option.pickedBy > 0);
    const most = Math.max(0, ...wrong.map((option) => option.pickedBy));

    return wrong.filter((option) => option.pickedBy === most);
};

export default function QuestionSummaryView({ assessmentId }: { assessmentId: string }) {
    const { data, isPending, error, refetch } = useQuizSummary(assessmentId);
    const [hardestFirst, setHardestFirst] = useState(false);

    const summary = data?.data;
    const questions = (summary?.questions ?? []).map((question, index) => ({
        question,
        number: index + 1,
    }));
    if (hardestFirst) questions.sort((a, b) => a.question.correct - b.question.correct);

    return (
        <main className="space-y-5">
            <BackButton href={`/teacher/dashboard/courses/assessment/${assessmentId}`}>
                Back to marks
            </BackButton>

            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-secondary p-2.5 text-primary">
                    <BarChart3 className="size-5" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Question summary
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {summary?.quiz.title ?? "How the class answered each question"}
                    </p>
                </div>
            </div>

            {isPending && <AnswersLoading />}
            {error && <AnswersError message={error.message} onRetry={() => void refetch()} />}

            {summary && summary.studentCount === 0 && (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
                    <UsersRound className="size-7 text-muted-foreground" />
                    <p className="mt-3 text-sm font-medium text-foreground">
                        No student has submitted this quiz yet.
                    </p>
                </div>
            )}

            {summary && summary.studentCount > 0 && (
                <>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                        <StatCard label="Students who submitted" value={summary.studentCount} />
                        <StatCard
                            label="Average marks"
                            value={`${summary.averageMarks} / ${summary.quiz.totalMarks}`}
                        />
                        <StatCard label="Questions" value={summary.questions.length} />
                    </div>

                    <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
                        <input
                            type="checkbox"
                            className="size-4 accent-primary"
                            checked={hardestFirst}
                            onChange={(event) => setHardestFirst(event.target.checked)}
                        />
                        Show the hardest questions first
                    </label>

                    <ol className="space-y-4">
                        {questions.map(({ question, number }) => (
                            <SummaryCard
                                key={question.id}
                                question={question}
                                number={number}
                                students={summary.studentCount}
                            />
                        ))}
                    </ol>
                </>
            )}
        </main>
    );
}

function SummaryCard({
    question,
    number,
    students,
}: {
    question: QuestionSummary;
    number: number;
    students: number;
}) {
    const mistakes = commonMistakes(question);
    const others = [
        question.partial && `${question.partial} partly correct`,
        question.wrong && `${question.wrong} wrong`,
        question.unanswered && `${question.unanswered} not answered`,
    ].filter(Boolean);

    return (
        <li className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-muted-foreground">Question {number}</p>
                    <h2 className="mt-1 whitespace-pre-wrap break-words font-semibold text-foreground">
                        {question.questionText}
                    </h2>
                </div>
                <p className="shrink-0 text-sm font-semibold text-foreground">
                    {question.correct} of {students} correct ({percent(question.correct, students)}%)
                </p>
            </div>

            <ul className="mt-4 space-y-3">
                {question.options.map((option, index) => (
                    <li key={option.id} className="text-sm">
                        <div className="flex items-start justify-between gap-3">
                            <span className="min-w-0 break-words text-foreground">
                                <span className="font-semibold">{optionLetter(index)}.</span>{" "}
                                {option.optionText}
                                {option.isCorrect && (
                                    <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                        <CheckCircle2 className="size-3.5" />
                                        Correct answer
                                    </span>
                                )}
                            </span>
                            <span className="shrink-0 text-xs font-medium text-muted-foreground">
                                {option.pickedBy} student{option.pickedBy === 1 ? "" : "s"}
                            </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                            <div
                                className={`h-full rounded-full ${option.isCorrect ? "bg-emerald-500" : "bg-red-400"}`}
                                style={{ width: `${percent(option.pickedBy, students)}%` }}
                            />
                        </div>
                    </li>
                ))}
            </ul>

            {(mistakes.length > 0 || others.length > 0) && (
                <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
                    {others.join(", ")}
                    {mistakes.length > 0 && (
                        <>
                            {others.length > 0 && ". "}
                            Most common mistake:{" "}
                            <span className="font-semibold text-foreground">
                                {mistakes.map((option) => option.letter).join(", ")}
                            </span>
                        </>
                    )}
                </p>
            )}
        </li>
    );
}
