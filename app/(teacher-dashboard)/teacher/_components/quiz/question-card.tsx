"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUpdateQuizQuestion } from "@/hooks/quiz.hook";
import type { QuizQuestion } from "@/types/quiz.types";

import QuestionEditor, {
    draftFromQuestion,
    toPayload,
    validateDraft,
    type DraftQuestion,
} from "./question-editor";

interface Props {
    quizId: string;
    question: QuizQuestion;
    index: number;
    canEdit: boolean;
}

export default function QuestionCard({ quizId, question, index, canEdit }: Props) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState<DraftQuestion>(() =>
        draftFromQuestion(question),
    );
    const [error, setError] = useState<string | null>(null);

    const { mutate, isPending } = useUpdateQuizQuestion(quizId);

    const startEdit = () => {
        setDraft(draftFromQuestion(question));
        setError(null);
        setEditing(true);
    };

    const save = () => {
        const msg = validateDraft(draft);
        if (msg) return setError(msg);
        setError(null);

        mutate(
            {
                questionId: question.id,
                payload: toPayload(draft, question.displayOrder),
            },
            { onSuccess: () => setEditing(false) },
        );
    };

    if (editing) {
        return (
            <div className="space-y-3">
                <QuestionEditor
                    index={index}
                    value={draft}
                    onChange={setDraft}
                    disabled={isPending}
                />
                {error && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </p>
                )}
                <div className="flex justify-end gap-2">
                    <Button
                        variant="outline"
                        className="rounded-lg"
                        onClick={() => setEditing(false)}
                        isDisabled={isPending}
                    >
                        Cancel
                    </Button>
                    <Button className="rounded-lg" onClick={save} isDisabled={isPending}>
                        {isPending ? "Saving..." : "Save changes"}
                    </Button>
                </div>
            </div>
        );
    }

    const options = [...question.options].sort(
        (a, b) => a.displayOrder - b.displayOrder,
    );

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Question {index + 1}
                    </p>
                    <h3 className="font-semibold text-slate-900">
                        {question.questionText}
                    </h3>
                    <div className="flex flex-wrap gap-2 pt-1 text-xs">
                        <span className="rounded-full bg-cyan-100 px-2.5 py-0.5 font-medium text-cyan-800">
                            {question.type === "SINGLE_CHOICE"
                                ? "Single choice"
                                : "Multiple choice"}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                            {Number(question.marks)} marks
                        </span>
                        {question.isRequired && (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                                Required
                            </span>
                        )}
                    </div>
                </div>

                {canEdit && (
                    <Button
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={startEdit}
                    >
                        <Pencil className="mr-1.5 h-4 w-4" />
                        Update
                    </Button>
                )}
            </div>

            <ul className="mt-4 space-y-2">
                {options.map((o) => (
                    <li
                        key={o.id}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${o.isCorrect
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-slate-200 text-slate-700"
                            }`}
                    >
                        {o.isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                            <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                        )}
                        <span>{o.optionText}</span>
                        {o.isCorrect && (
                            <span className="ml-auto text-xs font-medium">Correct</span>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}