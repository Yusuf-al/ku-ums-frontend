"use client";

import { ShieldAlert } from "lucide-react";

interface Props {
    secondsLeft: number | null; // null = student is on the page, hide the modal
    totalSeconds?: number;
}

export default function TabSwitchWarning({
    secondsLeft,
    totalSeconds = 5,
}: Props) {
    if (secondsLeft === null) return null;

    const submitting = secondsLeft <= 0;

    return (
        <div
            role="alertdialog"
            aria-modal="true"
            aria-live="assertive"
            aria-label="You left the quiz"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
        >
            <div className="w-full max-w-md rounded-2xl border border-red-200 bg-card p-8 text-center shadow-2xl">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <ShieldAlert className="size-7" />
                </div>

                <h2 className="mt-4 text-xl font-bold text-foreground">
                    {submitting ? "Submitting your quiz..." : "You left the quiz"}
                </h2>

                {submitting ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                        You were away for more than {totalSeconds} seconds, so your
                        answers are being submitted.
                    </p>
                ) : (
                    <>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Return to this page now, or your quiz will be submitted
                            automatically.
                        </p>

                        <p className="mt-5 text-6xl font-bold tabular-nums text-red-600">
                            {secondsLeft}
                        </p>

                        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-200">
                            <div
                                className="h-full rounded-full bg-red-500 transition-all duration-300"
                                style={{
                                    width: `${(secondsLeft / totalSeconds) * 100}%`,
                                }}
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}