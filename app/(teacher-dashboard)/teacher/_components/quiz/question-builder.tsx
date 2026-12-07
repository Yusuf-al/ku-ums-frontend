"use client";

import { useState } from "react";
import { Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCreateQuizQuestions } from "@/hooks/quiz.hook";

import ImportQuestionsDialog from "./import-questions-dialog";
import QuestionEditor, {
    newQuestion,
    toPayload,
    validateDraft,
    type DraftQuestion,
} from "./question-editor";
import ImportJsonDialog from "./import-json-dialog";
import ConfirmSubmitModal from "./confirm-submit-model";

// A single untouched blank question gets replaced by imported ones
const isPristine = (d: DraftQuestion[]) =>
    d.length === 1 &&
    !d[0].questionText.trim() &&
    d[0].options.every((o) => !o.optionText.trim());

export default function QuestionBuilder({ quizId }: { quizId: string }) {
    const [drafts, setDrafts] = useState<DraftQuestion[]>([newQuestion()]);
    const [error, setError] = useState<string | null>(null);
    const [imported, setImported] = useState({ ai: 0, json: 0 });
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { mutate, isPending } = useCreateQuizQuestions(quizId);

    const total = drafts.reduce((s, q) => s + (Number(q.marks) || 0), 0);

    const update = (key: string, q: DraftQuestion) =>
        setDrafts((d) => d.map((x) => (x.key === key ? q : x)));

    // Imported questions only fill the builder. Nothing is sent to the backend here.
    const handleImported = (items: DraftQuestion[], source: "ai" | "json") => {
        setError(null);
        setImported((c) => ({ ...c, [source]: c[source] + items.length }));
        setDrafts((d) => (isPristine(d) ? items : [...d, ...items]));
    };

    // Step 1: validate, then ask for confirmation
    const handleSubmit = () => {
        setError(null);

        for (let i = 0; i < drafts.length; i++) {
            const msg = validateDraft(drafts[i]);
            if (msg) return setError(`Question ${i + 1}: ${msg}`);
        }

        setConfirmOpen(true);
    };

    // Step 2: only runs after the teacher confirms in the modal
    const handleConfirm = () => {
        mutate(
            drafts.map((q, i) => toPayload(q, i + 1)),
            { onSuccess: () => setConfirmOpen(false) },
        );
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

                <div className="flex flex-wrap items-center gap-2">
                    <ImportJsonDialog
                        onImported={(items) => handleImported(items, "json")}
                        disabled={isPending}
                    />
                    <ImportQuestionsDialog
                        onImported={(items) => handleImported(items, "ai")}
                        disabled={isPending}
                    />
                </div>
            </div>

            {imported.json > 0 && (
                <p className="rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm text-cyan-800">
                    {imported.json} question{imported.json > 1 ? "s were" : " was"} loaded
                    from JSON. Review and edit them below, then save when you&apos;re
                    ready. Nothing has been sent to the server yet.
                </p>
            )}

            {imported.ai > 0 && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    {imported.ai} question{imported.ai > 1 ? "s were" : " was"} extracted
                    by AI. AI can make mistakes, so check every question, option and
                    correct answer before saving.
                </p>
            )}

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
                    {`Review & save ${drafts.length} question${drafts.length > 1 ? "s" : ""}`}
                </Button>
            </div>

            <ConfirmSubmitModal
                open={confirmOpen}
                drafts={drafts}
                isPending={isPending}
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleConfirm}
            />
        </div>
    );
}