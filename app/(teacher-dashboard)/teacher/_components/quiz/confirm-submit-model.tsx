"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

import { Button } from "@/components/ui/button";

import Modal from "./modal";
import type { DraftQuestion } from "./question-editor";

interface Props {
    open: boolean;
    drafts: DraftQuestion[];
    isPending: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function ConfirmSubmitModal({
    open,
    drafts,
    isPending,
    onClose,
    onConfirm,
}: Props) {
    const [verified, setVerified] = useState(false);

    // Always make the teacher re-confirm each time the modal opens
    useEffect(() => {
        if (open) setVerified(false);
    }, [open]);

    const total = drafts.reduce((s, q) => s + (Number(q.marks) || 0), 0);

    return (
        <Modal
            open={open}
            onClose={onClose}
            busy={isPending}
            maxWidth="max-w-2xl"
            title="Confirm before saving"
            description={`${drafts.length} question${drafts.length > 1 ? "s" : ""} · ${total} total marks`}
            footer={
                <>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        isDisabled={isPending}
                    >
                        Go back and review
                    </Button>
                    <Button
                        type="button"
                        onClick={onConfirm}
                        isDisabled={!verified || isPending}
                    >
                        {isPending ? "Saving..." : "Confirm & save"}
                    </Button>
                </>
            }
        >
            <div className="space-y-4">
                <ol className="space-y-3">
                    {drafts.map((q, i) => (
                        <li
                            key={q.key}
                            className="rounded-xl border border-slate-200 p-3 text-sm"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <p className="font-medium text-slate-900">
                                    {i + 1}. {q.questionText}
                                </p>
                                <span className="shrink-0 text-xs text-slate-500">
                                    {Number(q.marks)} marks ·{" "}
                                    {q.type === "SINGLE_CHOICE" ? "Single" : "Multiple"}
                                </span>
                            </div>
                            <ul className="mt-2 space-y-1">
                                {q.options.map((o) => (
                                    <li
                                        key={o.key}
                                        className={`flex items-center gap-2 rounded-md px-2 py-1 ${o.isCorrect
                                            ? "bg-emerald-50 text-emerald-900"
                                            : "text-slate-700"
                                            }`}
                                    >
                                        {o.isCorrect ? (
                                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                        ) : (
                                            <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                                        )}
                                        {o.optionText}
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ol>

                <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-cyan-700"
                        checked={verified}
                        onChange={(e) => setVerified(e.target.checked)}
                        disabled={isPending}
                    />
                    <span>
                        I have checked that every question, option and correct answer
                        above is accurate.
                    </span>
                </label>
            </div>
        </Modal>
    );
}