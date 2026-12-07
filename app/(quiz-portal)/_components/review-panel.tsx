"use client";

import { AlertCircle, CheckCircle2, Pencil, Send } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AnswerMap, StudentQuestion } from "@/types/quiz-attempt.types";

interface Props {
    questions: StudentQuestion[];
    answers: AnswerMap;
    submitting: boolean;
    error: string | null;
    onEdit: (index: number) => void;
    onSubmit: () => void;
}

export default function ReviewPanel({
    questions,
    answers,
    submitting,
    error,
    onEdit,
    onSubmit,
}: Props) {
    const isAnswered = (q: StudentQuestion) => (answers[q.id]?.length ?? 0) > 0;

    const answeredCount = questions.filter(isAnswered).length;
    const unansweredCount = questions.length - answeredCount;
    const requiredMissing = questions.filter(
        (q) => q.isRequired && !isAnswered(q),
    ).length;

    return (
        <div className="space-y-5">
            <Card className="border-slate-200 shadow-sm">
                <CardContent className="space-y-4 p-5 sm:p-6">
                    <div>
                        <h2 className="text-lg font-semibold text-[#17364D]">
                            Review your answers
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Check every question before you submit. You can go back and
                            change any answer.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Total</p>
                            <p className="text-xl font-bold text-[#17364D]">
                                {questions.length}
                            </p>
                        </div>
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                            <p className="text-xs text-emerald-700">Answered</p>
                            <p className="text-xl font-bold text-emerald-700">
                                {answeredCount}
                            </p>
                        </div>
                        <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                            <p className="text-xs text-amber-700">Unanswered</p>
                            <p className="text-xl font-bold text-amber-700">
                                {unansweredCount}
                            </p>
                        </div>
                    </div>

                    {requiredMissing > 0 && (
                        <p className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                            {requiredMissing} required question
                            {requiredMissing > 1 ? "s are" : " is"} still unanswered.
                            Answer {requiredMissing > 1 ? "them" : "it"} to submit.
                        </p>
                    )}

                    {requiredMissing === 0 && unansweredCount > 0 && (
                        <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                            {unansweredCount} question{unansweredCount > 1 ? "s are" : " is"}{" "}
                            unanswered. You can still submit, but those will score zero.
                        </p>
                    )}
                </CardContent>
            </Card>

            <ol className="space-y-3">
                {questions.map((q, i) => {
                    const answered = isAnswered(q);
                    const selected = q.options.filter((o) =>
                        answers[q.id]?.includes(o.id),
                    );

                    return (
                        <li key={q.id}>
                            <Card
                                className={`shadow-sm ${answered ? "border-slate-200" : "border-amber-200"
                                    }`}
                            >
                                <CardContent className="flex items-start gap-3 p-4">
                                    <div
                                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${answered
                                            ? "bg-[#00AEEF] text-white"
                                            : "bg-amber-100 text-amber-800"
                                            }`}
                                    >
                                        {i + 1}
                                    </div>

                                    <div className="min-w-0 flex-1 space-y-2">
                                        <p className="line-clamp-2 text-sm font-medium text-slate-900">
                                            {q.questionText}
                                        </p>

                                        {answered ? (
                                            <ul className="space-y-1">
                                                {selected.map((o) => (
                                                    <li
                                                        key={o.id}
                                                        className="flex items-start gap-2 text-sm text-slate-700"
                                                    >
                                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                                        {o.optionText}
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant="outline"
                                                    className="border-amber-200 bg-amber-50 text-amber-700"
                                                >
                                                    Unanswered
                                                </Badge>
                                                {q.isRequired && (
                                                    <span className="text-xs font-medium text-red-600">
                                                        Required
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(i)}
                                        isDisabled={submitting}
                                    >
                                        <Pencil className="mr-1.5 size-3.5" />
                                        {answered ? "Edit" : "Answer"}
                                    </Button>
                                </CardContent>
                            </Card>
                        </li>
                    );
                })}
            </ol>

            {error && (
                <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    {error}
                </p>
            )}

            <div className="flex justify-end">
                <Button
                    type="button"
                    onClick={onSubmit}
                    isDisabled={submitting || requiredMissing > 0}
                    className="w-full bg-[#F58220] text-white hover:bg-[#df7015] sm:w-auto"
                >
                    <Send className="mr-2 size-4" />
                    {submitting ? "Submitting..." : "Submit Quiz"}
                </Button>
            </div>
        </div>
    );
}