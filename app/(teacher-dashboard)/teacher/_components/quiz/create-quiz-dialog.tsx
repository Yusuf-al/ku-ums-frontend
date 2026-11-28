"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCreateQuiz } from "@/hooks/quiz.hook";

interface Props {
    offeredCourseId: string;
    assessmentId: string;
}

const initial = {
    title: "",
    description: "",
    instructions: "",
    startAt: "",
    endAt: "",
    durationMinutes: "",
    shuffleQuestions: false,
    shuffleOptions: false,
};

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20";

export default function CreateQuizDialog({
    offeredCourseId,
    assessmentId,
}: Props) {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(initial);
    const [error, setError] = useState<string | null>(null);

    const { mutate, isPending } = useCreateQuiz(offeredCourseId, assessmentId);

    const set = <K extends keyof typeof initial>(
        key: K,
        value: (typeof initial)[K],
    ) => setForm((f) => ({ ...f, [key]: value }));

    // Close on Escape + lock body scroll while open
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isPending) setOpen(false);
        };
        document.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [open, isPending]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!form.title.trim()) return setError("Title is required");
        if (!form.startAt || !form.endAt)
            return setError("Start and end time are required");

        const start = new Date(form.startAt);
        const end = new Date(form.endAt);
        if (end <= start) return setError("End time must be after start time");

        mutate(
            {
                title: form.title.trim(),
                description: form.description.trim() || undefined,
                instructions: form.instructions.trim() || undefined,
                startAt: start.toISOString(),
                endAt: end.toISOString(),
                durationMinutes: form.durationMinutes
                    ? Number(form.durationMinutes)
                    : undefined,
                shuffleQuestions: form.shuffleQuestions,
                shuffleOptions: form.shuffleOptions,
            },
            {
                onSuccess: () => {
                    setOpen(false);
                    setForm(initial);
                },
            },
        );
    };

    return (
        <>
            <Button className="rounded-lg" onClick={() => setOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create quiz
            </Button>

            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget && !isPending) setOpen(false);
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-quiz-title"
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
                    >
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                                <h2
                                    id="create-quiz-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Create quiz
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Set up the quiz details. You can add questions after creating
                                    it.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                disabled={isPending}
                                className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                                aria-label="Close"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="title" className="text-sm font-medium">
                                    Title
                                </label>
                                <input
                                    id="title"
                                    maxLength={200}
                                    className={inputClass}
                                    value={form.title}
                                    onChange={(e) => set("title", e.target.value)}
                                    placeholder="Quiz 1"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="description" className="text-sm font-medium">
                                    Description
                                </label>
                                <textarea
                                    id="description"
                                    rows={2}
                                    className={inputClass}
                                    value={form.description}
                                    onChange={(e) => set("description", e.target.value)}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="instructions" className="text-sm font-medium">
                                    Instructions
                                </label>
                                <textarea
                                    id="instructions"
                                    rows={3}
                                    className={inputClass}
                                    value={form.instructions}
                                    onChange={(e) => set("instructions", e.target.value)}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label htmlFor="startAt" className="text-sm font-medium">
                                        Start at
                                    </label>
                                    <input
                                        id="startAt"
                                        type="datetime-local"
                                        className={inputClass}
                                        value={form.startAt}
                                        onChange={(e) => set("startAt", e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label htmlFor="endAt" className="text-sm font-medium">
                                        End at
                                    </label>
                                    <input
                                        id="endAt"
                                        type="datetime-local"
                                        className={inputClass}
                                        value={form.endAt}
                                        onChange={(e) => set("endAt", e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="duration" className="text-sm font-medium">
                                    Duration (minutes)
                                </label>
                                <input
                                    id="duration"
                                    type="number"
                                    min={1}
                                    className={inputClass}
                                    value={form.durationMinutes}
                                    onChange={(e) => set("durationMinutes", e.target.value)}
                                    placeholder="Optional"
                                />
                            </div>

                            <div className="space-y-3 rounded-lg border border-slate-200 p-3">
                                <label className="flex cursor-pointer items-center justify-between text-sm font-medium">
                                    Shuffle questions
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 accent-cyan-700"
                                        checked={form.shuffleQuestions}
                                        onChange={(e) => set("shuffleQuestions", e.target.checked)}
                                    />
                                </label>
                                <label className="flex cursor-pointer items-center justify-between text-sm font-medium">
                                    Shuffle options
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 accent-cyan-700"
                                        checked={form.shuffleOptions}
                                        onChange={(e) => set("shuffleOptions", e.target.checked)}
                                    />
                                </label>
                            </div>

                            {error && <p className="text-sm text-red-600">{error}</p>}

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setOpen(false)}
                                    isDisabled={isPending}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" isDisabled={isPending}>
                                    {isPending ? "Creating..." : "Create quiz"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}