
"use client";

import {
    AlertCircle,
    CheckCircle2,
    X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface AttendanceConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    totalStudents: number;
    presentCount: number;
    absentCount: number;
    notMarkedCount: number;
    isLoading: boolean;
    onConfirm: () => void;
}

export default function AttendanceConfirmDialog({
    open,
    onOpenChange,
    totalStudents,
    presentCount,
    absentCount,
    notMarkedCount,
    isLoading,
    onConfirm,
}: AttendanceConfirmDialogProps) {
    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isLoading) {
                    onOpenChange(false);
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="attendance-dialog-title"
                className="w-full max-w-md rounded-xl border bg-background p-6 shadow-xl"
            >
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>

                        <div>
                            <h2
                                id="attendance-dialog-title"
                                className="font-semibold"
                            >
                                Confirm Attendance
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Review the attendance summary.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => onOpenChange(false)}
                        className="rounded-md p-1 text-muted-foreground hover:bg-muted disabled:opacity-50"
                        aria-label="Close dialog"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="mt-6 space-y-3">
                    <div className="rounded-lg bg-primary/5 p-4 text-center">
                        <p className="text-3xl font-bold text-primary">
                            {presentCount}
                        </p>

                        <p className="mt-1 text-sm font-medium">
                            Students marked present
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <SummaryItem
                            label="Total Students"
                            count={totalStudents}
                        />

                        <SummaryItem
                            label="Present"
                            count={presentCount}
                        />

                        <SummaryItem
                            label="Absent"
                            count={absentCount}
                        />

                        <SummaryItem
                            label="Not Marked"
                            count={notMarkedCount}
                        />
                    </div>

                    {notMarkedCount > 0 && (
                        <div className="flex gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-3 text-sm">
                            <AlertCircle className="h-5 w-5 shrink-0 text-yellow-600" />

                            <p>
                                {notMarkedCount} student(s) have not been
                                marked. You can still submit, but review
                                these records before confirming.
                            </p>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        isDisabled={isLoading}
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="button"
                        isDisabled={isLoading || totalStudents === 0}
                        onClick={onConfirm}
                    >
                        {isLoading
                            ? "Submitting..."
                            : "Confirm & Submit"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

function SummaryItem({
    label,
    count,
}: {
    label: string;
    count: number;
}) {
    return (
        <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">
                {label}
            </p>

            <p className="mt-1 text-lg font-semibold">
                {count}
            </p>
        </div>
    );
}
