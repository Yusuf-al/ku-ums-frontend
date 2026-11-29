"use client";

import { useState } from "react";
import { Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";


import QuestionEditor, {
    newQuestion,
    toPayload,
    validateDraft,
    type DraftQuestion,
} from "./question-editor";
import { useCreateQuizQuestions } from "@/hooks/quiz.hook";

export default function QuestionBuilder({ quizId }: { quizId: string }) {
    const [drafts, setDrafts] = useState<DraftQuestion[]>([newQuestion()]);
    const [error, setError] = useState<string | null>(null);

    const { mutate, isPending } = useCreateQuizQuestions(quizId);

    const total = drafts.reduce((s, q) => s + (Number(q.marks) || 0), 0);

    const update = (key: string, q: DraftQuestion) =>
        setDrafts((d) => d.map((x) => (x.key === key ? q : x)));

    const handleSubmit = () => {
        setError(null);

        for (let i = 0; i < drafts.length; i++) {
            const msg = validateDraft(drafts[i]);
            if (msg) return setError(`Question ${i + 1}: ${msg}`);
        }

        mutate(drafts.map((q, i) => toPayload(q, i + 1)));
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-semibold text-slate-900">Add questions</h2>
                    <p className="text-sm text-slate-500">
                        {drafts.length} question{drafts.length > 1 ? "s" : ""} · {total}{" "}
                        total marks
                    </p>
                </div>
            </div>

            {drafts.map((q, i) => (
                <QuestionEditor
                    key={q.key}
                    index={i}
                    value={q}
                    onChange={(next) => update(q.key, next)}
                    onRemove={
                        drafts.length > 1
                            ? () => setDrafts((d) => d.filter((x) => x.key !== q.key))
                            : undefined
                    }
                    disabled={isPending}
                />
            ))}

            <Button
                type="button"
                variant="outline"
                className="rounded-lg"
                onClick={() => setDrafts((d) => [...d, newQuestion()])}
                isDisabled={isPending}
            >
                <Plus className="mr-2 h-4 w-4" />
                Add another question
            </Button>

            {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}

            <div className="flex justify-end">
                <Button
                    type="button"
                    className="rounded-lg"
                    onClick={handleSubmit}
                    isDisabled={isPending}
                >
                    <Save className="mr-2 h-4 w-4" />
                    {isPending ? "Saving..." : `Save ${drafts.length} question${drafts.length > 1 ? "s" : ""}`}
                </Button>
            </div>
        </div>
    );
}