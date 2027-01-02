"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCreateQuiz, useUpdateQuiz } from "@/hooks/quiz.hook";
import type { Quiz } from "@/types/quiz.types";

interface CreateProps {
    offeredCourseId: string;
    assessmentId: string;
}

interface DialogProps {
    label: string;
    saveLabel: string;
    hint: string;
    icon: React.ReactNode;
    variant?: "default" | "outline";
    initial: QuizForm;
    isPending: boolean;
    onSave: (values: QuizValues, close: () => void) => void;
}

const emptyForm = {
    title: "",
    description: "",
    instructions: "",
    startAt: "",
    endAt: "",
    durationMinutes: "",
    shuffleQuestions: false,
    shuffleOptions: false,
};

type QuizForm = typeof emptyForm;

interface QuizValues {
    title: string;
    description: string | null;
    instructions: string | null;
    startAt: string;
    endAt: string;
    durationMinutes: number | null;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
}

/** ISO time -> value of a datetime-local input, in the time of this computer */
const toLocalInput = (iso: string) => {
    const date = new Date(iso);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16);
};

const formFromQuiz = (quiz: Quiz): QuizForm => ({
    title: quiz.title,
    description: quiz.description ?? "",
    instructions: quiz.instructions ?? "",
    startAt: toLocalInput(quiz.startAt),
    endAt: toLocalInput(quiz.endAt),
    durationMinutes: quiz.durationMinutes ? String(quiz.durationMinutes) : "",
    shuffleQuestions: quiz.shuffleQuestions,
    shuffleOptions: quiz.shuffleOptions,
});

const inputClass =
    "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export default function CreateQuizDialog({
    offeredCourseId,
    assessmentId,
}: CreateProps) {
    const { mutate, isPending } = useCreateQuiz(offeredCourseId, assessmentId);

    return (
        <QuizDialog
            label="Create quiz"
            saveLabel="Create quiz"
            hint="Set up the quiz details. You can add questions after creating it."
            icon={<Plus />}
            initial={emptyForm}
            isPending={isPending}
            onSave={(values, close) => mutate(values, { onSuccess: close })}
        />
    );
}

/** Only for drafts: the backend refuses changes once the quiz is published */
export function EditQuizDialog({ quiz }: { quiz: Quiz }) {
    const { mutate, isPending } = useUpdateQuiz(quiz.id, quiz.assessmentId);

    return (
        <QuizDialog
            label="Edit quiz"
            saveLabel="Save changes"
            hint="Change the title, times and settings. This is possible until you publish the quiz."
            icon={<Pencil />}
            variant="outline"
            initial={formFromQuiz(quiz)}
            isPending={isPending}
            onSave={(values, close) => mutate(values, { onSuccess: close })}
        />
    );
}

function QuizDialog({
    label,
    saveLabel,
    hint,
    icon,
    variant = "default",
    initial,
    isPending,
    onSave,
}: DialogProps) {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(initial);
    const [error, setError] = useState<string | null>(null);

    const openDialog = () => {
        setForm(initial);
        setError(null);
        setOpen(true);
    };

    const set = <K extends keyof QuizForm>(key: K, value: QuizForm[K]) => setForm((f) => ({ ...f, [key]: value }));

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

        onSave(
            {
                title: form.title.trim(),
                description: form.description.trim() || null,
                instructions: form.instructions.trim() || null,
                startAt: start.toISOString(),
                endAt: end.toISOString(),
                durationMinutes: form.durationMinutes
                    ? Number(form.durationMinutes)
                    : null,
                shuffleQuestions: form.shuffleQuestions,
                shuffleOptions: form.shuffleOptions,
            },
            () => setOpen(false),
        );
    };

    return (
        <>
            <Button variant={variant} onClick={openDialog}>
                {icon}
                {label}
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
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
                    >
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                                <h2
                                    id="create-quiz-title"
                                    className="text-lg font-bold text-foreground"
                                >
                                    {label}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {hint}
                                </p>
                            </div>
                            <Button variant="ghost" size="icon-sm"
                                type="button"
                                onClick={() => setOpen(false)}
                                isDisabled={isPending}
                                aria-label="Close"
                            >
                                <X />
                            </Button>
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

                            <div className="space-y-3 rounded-lg border border-border p-3">
                                <label className="flex cursor-pointer items-center justify-between text-sm font-medium">
                                    Shuffle questions
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 accent-primary"
                                        checked={form.shuffleQuestions}
                                        onChange={(e) => set("shuffleQuestions", e.target.checked)}
                                    />
                                </label>
                                <label className="flex cursor-pointer items-center justify-between text-sm font-medium">
                                    Shuffle options
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 accent-primary"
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
                                    {isPending ? "Saving..." : saveLabel}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}