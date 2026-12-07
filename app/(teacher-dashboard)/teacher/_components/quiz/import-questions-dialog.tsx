"use client";

import { useState } from "react";
import { FileUp, RotateCcw, Sparkles } from "lucide-react";

import { DEFAULT_EXTRACTION_PROMPT, ExtractedQuestion } from "@/api/quiz.api";
import { Button } from "@/components/ui/button";
import { useExtractQuizQuestions } from "@/hooks/quiz.hook";


import Modal from "./modal";
import { inputClass, type DraftQuestion } from "./question-editor";

interface Props {
    onImported: (drafts: DraftQuestion[]) => void;
    disabled?: boolean;
}

const MAX_SIZE = 10 * 1024 * 1024;
const rid = () => Math.random().toString(36).slice(2, 10);

function toDraft(q: ExtractedQuestion): DraftQuestion {
    return {
        key: rid(),
        questionText: q.questionText,
        type: q.type,
        marks: String(q.marks),
        isRequired: q.isRequired ?? true,
        options: q.options.map((o) => ({
            key: rid(),
            optionText: o.optionText,
            isCorrect: o.isCorrect,
        })),
    };
}

export default function ImportQuestionsDialog({
    onImported,
    disabled,
}: Props) {
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [prompt, setPrompt] = useState(DEFAULT_EXTRACTION_PROMPT);
    const [error, setError] = useState<string | null>(null);

    const { mutate, isPending } = useExtractQuizQuestions();

    const close = () => {
        if (isPending) return;
        setOpen(false);
        setError(null);
    };

    const pickFile = (f: File | null) => {
        setError(null);
        if (!f) return setFile(null);

        const ok = /\.(docx|pdf)$/i.test(f.name);
        if (!ok) {
            setFile(null);
            return setError("Only .docx and .pdf files are supported");
        }
        if (f.size > MAX_SIZE) {
            setFile(null);
            return setError("File is too large (max 10 MB)");
        }
        setFile(f);
    };

    const extract = () => {
        setError(null);
        if (!file) return setError("Please choose a .docx or .pdf file");
        if (!prompt.trim()) return setError("The extraction prompt can't be empty");

        mutate(
            { file, prompt },
            {
                onSuccess: (res) => {
                    const questions = res?.data?.questions ?? [];
                    if (!questions.length) {
                        return setError(
                            "No questions were found in this document. Try adjusting the prompt.",
                        );
                    }
                    onImported(questions.map(toDraft));
                    setOpen(false);
                    setFile(null);
                },
                onError: (e: any) =>
                    setError(
                        e?.response?.data?.message ??
                        e?.message ??
                        "Failed to extract questions",
                    ),
            },
        );
    };

    return (
        <>
            <Button
                type="button"
                variant="outline"
                className="rounded-lg"
                onClick={() => setOpen(true)}
                isDisabled={disabled}
            >
                <Sparkles className="mr-2 h-4 w-4" />
                Import from file (AI)
            </Button>

            <Modal
                open={open}
                onClose={close}
                busy={isPending}
                maxWidth="max-w-2xl"
                title="Import questions from a file"
                description="AI reads your document and loads the questions into the builder for you to review."
                footer={
                    <>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={close}
                            isDisabled={isPending}
                        >
                            Cancel
                        </Button>
                        <Button type="button" onClick={extract} isDisabled={isPending}>
                            <Sparkles className="mr-2 h-4 w-4" />
                            {isPending ? "Extracting..." : "Extract questions"}
                        </Button>
                    </>
                }
            >
                <div className="space-y-5">
                    {/* File */}
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-700">
                            Document (.docx or .pdf, max 10 MB)
                        </label>
                        <label
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 hover:border-cyan-600 ${isPending ? "pointer-events-none opacity-60" : ""
                                }`}
                        >
                            <div className="rounded-lg bg-cyan-100 p-2 text-cyan-800">
                                <FileUp className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 text-sm">
                                <p className="truncate font-medium text-slate-900">
                                    {file ? file.name : "Choose a file"}
                                </p>
                                <p className="text-slate-500">
                                    {file
                                        ? `${(file.size / 1024).toFixed(0)} KB`
                                        : "Click to browse"}
                                </p>
                            </div>
                            <input
                                type="file"
                                className="hidden"
                                accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                            />
                        </label>
                    </div>

                    {/* Prompt */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-slate-700">
                                Extraction prompt
                            </label>
                            <button
                                type="button"
                                className="flex items-center text-xs text-cyan-700 hover:underline disabled:opacity-50"
                                onClick={() => setPrompt(DEFAULT_EXTRACTION_PROMPT)}
                                disabled={isPending || prompt === DEFAULT_EXTRACTION_PROMPT}
                            >
                                <RotateCcw className="mr-1 h-3 w-3" />
                                Reset to default
                            </button>
                        </div>
                        <textarea
                            rows={9}
                            maxLength={4000}
                            className={inputClass}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            disabled={isPending}
                        />
                        <p className="text-xs text-slate-500">
                            Edit this to change how questions are extracted, for example the
                            marks per question or how answers are marked.
                        </p>
                    </div>

                    {isPending && (
                        <p className="rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm text-cyan-800">
                            Reading your document. This can take up to a minute.
                        </p>
                    )}

                    {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                            {error}
                        </p>
                    )}
                </div>
            </Modal>
        </>
    );
}