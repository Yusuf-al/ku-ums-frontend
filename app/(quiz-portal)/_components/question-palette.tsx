"use client";

import type { AnswerMap, StudentQuestion } from "@/types/quiz-attempt.types";

interface Props {
    questions: StudentQuestion[];
    answers: AnswerMap;
    current: number;
    showCurrent: boolean; // false while on the review screen
    onJump: (index: number) => void;
}

export default function QuestionPalette({
    questions,
    answers,
    current,
    showCurrent,
    onJump,
}: Props) {
    const answeredCount = questions.filter(
        (q) => (answers[q.id]?.length ?? 0) > 0,
    ).length;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
                <h2 className="font-semibold text-foreground">Questions</h2>
                <span className="text-muted-foreground">
                    {answeredCount}/{questions.length} answered
                </span>
            </div>

            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
                {questions.map((q, i) => {
                    const answered = (answers[q.id]?.length ?? 0) > 0;
                    const isCurrent = showCurrent && i === current;

                    return (
                        <button
                            key={q.id}
                            type="button"
                            onClick={() => onJump(i)}
                            aria-label={`Question ${i + 1}, ${answered ? "answered" : "unanswered"}`}
                            aria-current={isCurrent ? "step" : undefined}
                            className={`flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition ${answered
                                ? "border-primary bg-primary text-white hover:bg-primary-hover"
                                : "border-border bg-card text-muted-foreground hover:border-primary"
                                } ${isCurrent ? "ring-2 ring-highlight ring-offset-2" : ""}`}
                        >
                            {i + 1}
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <span className="size-3 rounded bg-brand" />
                    Answered
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="size-3 rounded border border-border bg-card" />
                    Unanswered
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="size-3 rounded ring-2 ring-highlight" />
                    Current
                </span>
            </div>
        </div>
    );
}