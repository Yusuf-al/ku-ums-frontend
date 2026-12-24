"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

import { useStudentAttendanceHistory } from "@/hooks/attendance.hook";

interface Props {
    offeredCourseId: string;
    courseLabel: string;
    student: { id: string; name: string; code: string } | null;
    onClose: () => void;
}

// sessionDate is a date-only value stored at UTC midnight
const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });

export default function StudentAttendanceHistoryDialog({
    offeredCourseId,
    courseLabel,
    student,
    onClose,
}: Props) {
    const { data, isPending, isError, refetch } = useStudentAttendanceHistory(
        offeredCourseId,
        student?.id,
    );

    useEffect(() => {
        if (!student) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [student, onClose]);

    if (!student) return null;

    const present = data?.filter((r) => r.status === "PRESENT").length ?? 0;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="history-title"
                className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl border bg-background shadow-xl"
            >
                <div className="flex items-start justify-between gap-3 border-b p-5">
                    <div>
                        <h2 id="history-title" className="font-semibold">
                            {student.name} ({student.code})
                        </h2>
                        <p className="text-sm text-muted-foreground">{courseLabel}</p>
                        {!!data?.length && (
                            <p className="mt-1 text-sm">
                                Present in {present} of {data.length} classes
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        autoFocus
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-md p-1 hover:bg-muted"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="overflow-y-auto p-5">
                    {isPending ? (
                        <p className="text-sm text-muted-foreground">Loading history...</p>
                    ) : isError ? (
                        <p className="text-sm text-red-700">
                            Couldn&apos;t load the history.{" "}
                            <button type="button" className="underline" onClick={() => refetch()}>
                                Try again
                            </button>
                        </p>
                    ) : !data.length ? (
                        <p className="text-sm text-muted-foreground">
                            No attendance has been recorded for this student in this course.
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {data.map((record) => (
                                <li key={record.sessionId} className="flex items-center justify-between gap-3 py-3 text-sm">
                                    <div>
                                        <p className="font-medium">{formatDate(record.sessionDate)}</p>
                                        <p className="text-muted-foreground">
                                            {record.startTime} - {record.endTime}
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${record.status === "PRESENT" ? "bg-green-500/10 text-green-700" : "bg-red-500/10 text-red-700"}`}
                                    >
                                        {record.status === "PRESENT" ? "Present" : "Absent"}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
