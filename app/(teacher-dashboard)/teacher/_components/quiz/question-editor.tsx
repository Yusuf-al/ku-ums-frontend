"use client";

import { Plus, Trash2 } from "lucide-react";

import type {
    QuestionInput,
    QuestionType,
    QuizQuestion,
} from "@/types/quiz.types";
import { Button } from "@/components/ui/button";

/* ---------- Draft model + helpers (shared by builder and card) ---------- */

const uid = () => Math.random().toString(36).slice(2, 10);

export interface DraftOption {
    key: string;
    optionText: string;
    isCorrect: boolean;
}

export interface DraftQuestion {
    key: string;
    questionText: string;
    type: QuestionType;
    marks: string;
    isRequired: boolean;
    options: DraftOption[];
}

export const newOption = (): DraftOption => ({
    key: uid(),
    optionText: "",
    isCorrect: false,
});

export const newQuestion = (): DraftQuestion => ({
    key: uid(),
    questionText: "",
    type: "SINGLE_CHOICE",
    marks: "1",
    isRequired: true,
    options: [newOption(), newOption()],
});

export function draftFromQuestion(q: QuizQuestion): DraftQuestion {
    return {
        key: q.id,
        questionText: q.questionText,
        type: q.type,
        marks: String(Number(q.marks)),
        isRequired: q.isRequired,
        options: [...q.options]
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((o) => ({
                key: o.id,
                optionText: o.optionText,
                isCorrect: o.isCorrect,
            })),
    };
}

// Mirrors the backend publish rules so errors show before the request.
export function validateDraft(q: DraftQuestion): string | null {
    if (!q.questionText.trim()) return "Question text is required";

    const marks = Number(q.marks);
    if (!q.marks || Number.isNaN(marks) || marks <= 0)
        return "Marks must be greater than 0";

    if (q.options.length < 2) return "At least 2 options are required";
    if (q.options.some((o) => !o.optionText.trim()))
        return "Every option needs text";

    const correct = q.options.filter((o) => o.isCorrect).length;
    if (q.type === "SINGLE_CHOICE" && correct !== 1)
        return "Select exactly one correct answer";
    if (q.type === "MULTIPLE_CHOICE" && correct < 1)
        return "Select at least one correct answer";

    return null;
}

export function toPayload(q: DraftQuestion, displayOrder: number): QuestionInput {
    return {
        questionText: q.questionText.trim(),
        type: q.type,
        marks: Number(q.marks),
        displayOrder,
        isRequired: q.isRequired,
        options: q.options.map((o, i) => ({
            optionText: o.optionText.trim(),
            isCorrect: o.isCorrect,
            displayOrder: i + 1,
        })),
    };
}

/* ---------- Editor UI ---------- */

export const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20";

interface Props {
    value: DraftQuestion;
    onChange: (q: DraftQuestion) => void;
    index?: number;
    onRemove?: () => void;
    disabled?: boolean;
}

export default function QuestionEditor({
    value,
    onChange,
    index,
    onRemove,
    disabled,
}: Props) {
    const patch = (p: Partial<DraftQuestion>) => onChange({ ...value, ...p });

    const setType = (type: QuestionType) => {
        let options = value.options;
        if (type === "SINGLE_CHOICE") {
            // keep only the first correct option
            let seen = false;
            options = options.map((o) => {
                if (o.isCorrect && !seen) {
                    seen = true;
                    return o;
                }
                return { ...o, isCorrect: false };
            });
        }
        patch({ type, options });
    };

    const setOption = (key: string, p: Partial<DraftOption>) =>
        patch({
            options: value.options.map((o) => (o.key === key ? { ...o, ...p } : o)),
        });

    const markCorrect = (key: string, checked: boolean) => {
        if (value.type === "SINGLE_CHOICE") {
            patch({
                options: value.options.map((o) => ({ ...o, isCorrect: o.key === key })),
            });
        } else {
            setOption(key, { isCorrect: checked });
        }
    };

    const removeOption = (key: string) =>
        patch({ options: value.options.filter((o) => o.key !== key) });

    return (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900">
                    {index !== undefined ? `Question ${index + 1}` : "Edit question"}
                </h3>
                {onRemove && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-lg text-red-600"
                        onClick={onRemove}
                        isDisabled={disabled}
                    >
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        Remove
                    </Button>
                )}
            </div>

            <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">
                    Question text
                </label>
                <textarea
                    rows={2}
                    className={inputClass}
                    value={value.questionText}
                    onChange={(e) => patch({ questionText: e.target.value })}
                    disabled={disabled}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Type</label>
                    <select
                        className={inputClass}
                        value={value.type}
                        onChange={(e) => setType(e.target.value as QuestionType)}
                        disabled={disabled}
                    >
                        <option value="SINGLE_CHOICE">Single choice</option>
                        <option value="MULTIPLE_CHOICE">Multiple choice</option>
                    </select>
                </div>

                <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">Marks</label>
                    <input
                        type="number"
                        min={0}
                        step="0.5"
                        className={inputClass}
                        value={value.marks}
                        onChange={(e) => patch({ marks: e.target.value })}
                        disabled={disabled}
                    />
                </div>

                <label className="flex items-end gap-2 pb-2 text-sm font-medium text-slate-700">
                    <input
                        type="checkbox"
                        className="h-4 w-4 accent-cyan-700"
                        checked={value.isRequired}
                        onChange={(e) => patch({ isRequired: e.target.checked })}
                        disabled={disabled}
                    />
                    Required
                </label>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-700">
                        Options{" "}
                        <span className="font-normal text-slate-500">
                            (mark the correct{" "}
                            {value.type === "SINGLE_CHOICE" ? "answer" : "answers"})
                        </span>
                    </label>
                </div>

                {value.options.map((o, i) => (
                    <div key={o.key} className="flex items-center gap-2">
                        <input
                            type={value.type === "SINGLE_CHOICE" ? "radio" : "checkbox"}
                            name={`correct-${value.key}`}
                            className="h-4 w-4 shrink-0 accent-emerald-600"
                            checked={o.isCorrect}
                            onChange={(e) => markCorrect(o.key, e.target.checked)}
                            disabled={disabled}
                            aria-label={`Option ${i + 1} is correct`}
                        />
                        <input
                            className={inputClass}
                            placeholder={`Option ${i + 1}`}
                            value={o.optionText}
                            onChange={(e) => setOption(o.key, { optionText: e.target.value })}
                            disabled={disabled}
                        />
                        <button
                            type="button"
                            className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 disabled:opacity-40"
                            onClick={() => removeOption(o.key)}
                            disabled={disabled || value.options.length <= 2}
                            aria-label="Remove option"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                    onClick={() => patch({ options: [...value.options, newOption()] })}
                    isDisabled={disabled}
                >
                    <Plus className="mr-1.5 h-4 w-4" />
                    Add option
                </Button>
            </div>
        </div>
    );
}