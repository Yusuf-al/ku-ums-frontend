"use client";

import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export function AnswersLoading() {
    return (
        <div className="space-y-4" role="status" aria-label="Loading answers">
            <div className="h-24 animate-pulse rounded-xl border border-border bg-card" />
            <div className="h-48 animate-pulse rounded-xl border border-border bg-card" />
            <div className="h-48 animate-pulse rounded-xl border border-border bg-card" />
        </div>
    );
}

export function AnswersError({
    message,
    onRetry,
}: {
    message: string;
    onRetry: () => void;
}) {
    return (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <AlertCircle className="size-7 text-red-600" />
            <p className="mt-3 max-w-md text-sm font-medium text-foreground">{message}</p>
            <Button variant="outline" className="mt-4" onClick={onRetry}>
                Try again
            </Button>
        </div>
    );
}

export function StatCard({
    label,
    value,
    valueClassName = "text-foreground",
}: {
    label: string;
    value: string | number;
    valueClassName?: string;
}) {
    return (
        <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className={`mt-1 text-xl font-bold ${valueClassName}`}>{value}</p>
        </div>
    );
}

/** 0 -> A, 1 -> B ... */
export const optionLetter = (index: number) => String.fromCharCode(65 + index);
