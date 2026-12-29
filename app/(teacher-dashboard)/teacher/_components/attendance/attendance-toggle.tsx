"use client";

import type { AttendanceStatus } from "@/types/attendance.types";

interface Props {
    status: AttendanceStatus;
    studentName: string;
    disabled?: boolean;
    onChange: (status: AttendanceStatus) => void;
}

// Left = Absent, right = Present. No thumb means not marked.
export default function AttendanceToggle({
    status,
    studentName,
    disabled,
    onChange,
}: Props) {
    const marked = status === "ABSENT" || status === "PRESENT";

    return (
        <div
            role="group"
            aria-label={`Attendance for ${studentName}`}
            className={`relative inline-grid w-48 grid-cols-2 rounded-full border p-1 ${marked ? "bg-muted/50" : "border-dashed bg-background"}`}
        >
            {marked && (
                <span
                    aria-hidden
                    className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full transition-transform motion-reduce:transition-none ${status === "PRESENT" ? "translate-x-full bg-green-700" : "bg-red-700"}`}
                />
            )}

            {(["ABSENT", "PRESENT"] as const).map((value) => (
                <button
                    key={value}
                    type="button"
                    aria-pressed={status === value}
                    disabled={disabled}
                    onClick={() => onChange(value)}
                    className={`relative rounded-full py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary ${status === value ? "text-white dark:text-slate-950" : "text-muted-foreground"} ${disabled ? "cursor-default" : "cursor-pointer"}`}
                >
                    {value === "ABSENT" ? "Absent" : "Present"}
                </button>
            ))}
        </div>
    );
}
