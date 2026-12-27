import type { ReactNode } from "react";

const tones = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    error: "border-red-200 bg-red-50 text-red-700",
    neutral: "border-dashed border-border bg-card text-muted-foreground",
};

export default function ReviewNotice({
    tone,
    children,
}: {
    tone: keyof typeof tones;
    children: ReactNode;
}) {
    return (
        <div className={`rounded-xl border px-5 py-4 text-sm leading-6 ${tones[tone]}`}>
            {children}
        </div>
    );
}
