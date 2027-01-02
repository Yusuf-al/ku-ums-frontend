"use client";

import { useState } from "react";
import { CheckCircle2, Circle, CircleDashed, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/formateDate";
import type {
    AnswerResult,
    AnswerSheetData,
    ReviewAnswer,
    ReviewQuestion,
} from "@/types/quiz-answers.types";

import { StatCard, optionLetter } from "./AnswerStates";

const RESULT: Record<AnswerResult, { label: string; badge: string; card: string }> = {
    CORRECT: {
        label: "Correct",
        badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
        card: "border-l-emerald-500",
    },
    PARTIAL: {
        label: "Partly correct",
        badge: "bg-amber-50 text-amber-700 ring-amber-600/25",
        card: "border-l-amber-500",
    },
    WRONG: {
        label: "Wrong",
        badge: "bg-red-50 text-red-700 ring-red-600/25",
        card: "border-l-red-500",
    },
    UNANSWERED: {
        label: "Not answered",
        badge: "bg-muted text-muted-foreground ring-slate-500/25",
        card: "border-l-slate-300",
    },
};

interface Props {
    data: AnswerSheetData;
    /** How the chosen option is marked, e.g. "Student's answer" */
    answerLabel: string;
}

/** Every question with the chosen and the correct options. Read only. */
export default function AnswerSheet({ data, answerLabel }: Props) {
    const { quiz, questions, attempts } = data;
    const [attemptId, setAttemptId] = useState(attempts[0].id);
    const [onlyMistakes, setOnlyMistakes] = useState(false);

    const attempt = attempts.find((item) => item.id === attemptId) ?? attempts[0];
    const answers = new Map(attempt.answers.map((item) => [item.questionId, item]));
    const count = (result: AnswerResult) =>
        attempt.answers.filter((item) => item.result === result).length;

    const mistakes = attempt.answers.length - count("CORRECT");
    const shown = questions
        .map((question, index) => ({ question, index, answer: answers.get(question.id) }))
        .filter(({ answer }) => !onlyMistakes || answer?.result !== "CORRECT");

    return (
        <div className="space-y-5">
            {attempts.length > 1 && (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Attempts">
                    {attempts.map((item) => (
                        <Button
                            key={item.id}
                            size="sm"
                            variant={item.id === attempt.id ? "default" : "outline"}
                            aria-pressed={item.id === attempt.id}
                            onClick={() => setAttemptId(item.id)}
                        >
                            Attempt {item.attemptNumber}
                        </Button>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
                <StatCard label="Marks" value={`${attempt.obtainedMarks} / ${quiz.totalMarks}`} />
                <StatCard
                    label="Correct"
                    value={count("CORRECT")}
                    valueClassName="text-emerald-700"
                />
                {count("PARTIAL") > 0 && (
                    <StatCard
                        label="Partly correct"
                        value={count("PARTIAL")}
                        valueClassName="text-amber-700"
                    />
                )}
                <StatCard
                    label="Wrong"
                    value={count("WRONG")}
                    valueClassName="text-red-700"
                />
                <StatCard
                    label="Not answered"
                    value={count("UNANSWERED")}
                    valueClassName="text-muted-foreground"
                />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                    {attempt.submittedAt &&
                        `Submitted ${formatDateTime(attempt.submittedAt)}`}
                </p>

                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
                    <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={onlyMistakes}
                        onChange={(event) => setOnlyMistakes(event.target.checked)}
                    />
                    Show only mistakes ({mistakes})
                </label>
            </div>

            {shown.length === 0 ? (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
                    <CheckCircle2 className="size-7 text-emerald-600" />
                    <p className="mt-3 text-sm font-medium text-foreground">
                        No mistakes. Every answer is correct.
                    </p>
                </div>
            ) : (
                <ol className="space-y-4">
                    {shown.map(({ question, index, answer }) => (
                        <AnswerCard
                            key={question.id}
                            question={question}
                            index={index}
                            answer={answer}
                            answerLabel={answerLabel}
                        />
                    ))}
                </ol>
            )}
        </div>
    );
}

function AnswerCard({
    question,
    index,
    answer,
    answerLabel,
}: {
    question: ReviewQuestion;
    index: number;
    answer?: ReviewAnswer;
    answerLabel: string;
}) {
    const result = RESULT[answer?.result ?? "UNANSWERED"];

    return (
        <li
            className={`rounded-xl border border-l-4 border-border bg-card p-4 sm:p-5 ${result.card}`}
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-muted-foreground">
                        Question {index + 1}
                        {question.type === "MULTIPLE_CHOICE" && " · more than one answer possible"}
                    </p>
                    <h3 className="mt-1 whitespace-pre-wrap break-words font-semibold text-foreground">
                        {question.questionText}
                    </h3>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${result.badge}`}
                    >
                        {result.label}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                        {answer?.marksAwarded ?? 0} / {question.marks}
                    </span>
                </div>
            </div>

            <ul className="mt-4 space-y-2">
                {question.options.map((option, i) => {
                    const isPicked = answer?.selectedOptionIds.includes(option.id) ?? false;

                    return (
                        <li
                            key={option.id}
                            className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-sm ${
                                option.isCorrect
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                    : isPicked
                                      ? "border-red-200 bg-red-50 text-red-900"
                                      : "border-border text-foreground"
                            }`}
                        >
                            {option.isCorrect ? (
                                isPicked ? (
                                    <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                ) : (
                                    <CircleDashed className="size-4 shrink-0 text-emerald-600" />
                                )
                            ) : isPicked ? (
                                <XCircle className="size-4 shrink-0 text-red-600" />
                            ) : (
                                <Circle className="size-4 shrink-0 text-slate-300" />
                            )}

                            <span className="min-w-0 flex-1 break-words">
                                <span className="font-semibold">{optionLetter(i)}.</span>{" "}
                                {option.optionText}
                            </span>

                            <span className="text-xs font-semibold">
                                {[isPicked && answerLabel, option.isCorrect && "Correct answer"]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </li>
    );
}
