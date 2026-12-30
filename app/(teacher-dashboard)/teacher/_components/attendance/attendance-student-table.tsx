"use client";

import { Ban, CheckCheck, RotateCcw, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {

    AttendanceStatus,
} from "@/types/attendance.types";
import { AssignedCourseStudent } from "@/types/student.type";
import type { StudentCourseSummary } from "@/hooks/attendance.hook";

import AttendanceToggle from "./attendance-toggle";
import { getAttendanceLevel, LEVEL_COLORS } from "@/lib/attendance.utils";

interface AttendanceStudentTableProps {
    students: AssignedCourseStudent[];
    statusOf: (studentId: string) => AttendanceStatus;
    /** Always absent, the teacher cannot change it */
    blockedIds: Set<string>;
    onStatusChange: (
        studentId: string,
        status: AttendanceStatus
    ) => void;
    onMarkAllPresent: () => void;
    /** Undo every selection that is not submitted yet */
    onClear: () => void;
    canClear: boolean;
    /** Saved attendance: show statuses as plain badges, no controls. */
    readOnly?: boolean;
    summaries?: StudentCourseSummary[];
    summaryState: "loading" | "error" | "ready";
    onViewHistory: (student: { id: string; name: string; code: string }) => void;
    highlightUnmarked?: boolean;
}

export default function AttendanceStudentTable({
    students,
    statusOf,
    blockedIds,
    onStatusChange,
    onMarkAllPresent,
    onClear,
    canClear,
    readOnly = false,
    summaries,
    summaryState,
    onViewHistory,
    highlightUnmarked = false,
}: AttendanceStudentTableProps) {
    if (!students.length) {
        return (
            <div className="rounded-xl border border-dashed py-12 text-center">
                <Users className="mx-auto mb-3 h-9 w-9 text-muted-foreground" />

                <h3 className="font-semibold">
                    No Registered Students
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    No students are registered for this offered course.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold">
                        {readOnly ? "Submitted Attendance Records" : "Student Attendance"}
                    </h2>

                    <p className="text-sm text-muted-foreground">
                        {readOnly
                            ? "Saved statuses for this class session (read-only)."
                            : `${students.length} registered students`}
                    </p>
                </div>

                {!readOnly && (
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            isDisabled={!canClear}
                            onClick={onClear}
                        >
                            <RotateCcw />
                            Clear
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onMarkAllPresent}
                        >
                            <CheckCheck />
                            Mark all as present
                        </Button>
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold">
                                    #
                                </th>

                                <th className="px-4 py-3 text-left font-semibold">
                                    Student ID
                                </th>

                                <th className="px-4 py-3 text-left font-semibold">
                                    Student Name
                                </th>

                                <th className="px-4 py-3 text-left font-semibold">
                                    Student Attendance
                                </th>

                                <th className="px-4 py-3 text-left font-semibold">
                                    Attendance Status
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">
                            {students.map((item, index) => {
                                const student = item.registration.student;
                                const status = statusOf(student.id);
                                const isBlocked = blockedIds.has(student.id);

                                const summary = summaries?.find(
                                    (s) => s.studentId === student.id,
                                );
                                const total = summary?.totalConductedLectures ?? 0;
                                const level = LEVEL_COLORS[
                                    getAttendanceLevel(summary?.attendancePercentage ?? 0)
                                ];
                                const unmarked = highlightUnmarked && status === "NOT_MARKED";

                                return (
                                    <tr
                                        key={student.id}
                                        className={unmarked ? "bg-amber-50" : "transition-colors hover:bg-muted/30"}
                                    >
                                        <td className="px-4 py-3">
                                            {index + 1}
                                        </td>

                                        <td className="px-4 py-3 font-medium">
                                            {student.studentId}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap items-center gap-2 font-medium">
                                                {student.user.name}
                                                {isBlocked && (
                                                    <Badge variant="destructive">
                                                        <Ban />
                                                        Blocked
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="text-xs text-muted-foreground">
                                                {student.user.email}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onViewHistory({
                                                        id: student.id,
                                                        name: student.user.name,
                                                        code: String(student.studentId),
                                                    })
                                                }
                                                aria-label={`View attendance history of ${student.user.name}`}
                                                className={`rounded-lg border px-3 py-1.5 text-left hover:border-primary ${total ? level.bg : ""}`}
                                            >
                                                {summaryState === "loading" ? (
                                                    <span className="text-muted-foreground">Loading...</span>
                                                ) : summaryState === "error" ? (
                                                    <span className="text-muted-foreground">Unavailable</span>
                                                ) : total ? (
                                                    <>
                                                        <span className={`block font-semibold ${level.text}`}>
                                                            {summary!.attendancePercentage}%
                                                        </span>
                                                        <span className="block text-xs text-muted-foreground">
                                                            {summary!.totalPresent} of {total} classes
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-muted-foreground">No classes yet</span>
                                                )}
                                            </button>
                                        </td>

                                        <td className="px-4 py-3">
                                            <AttendanceToggle
                                                status={status}
                                                studentName={student.user.name}
                                                disabled={readOnly || isBlocked}
                                                onChange={(next) => onStatusChange(student.id, next)}
                                            />
                                            {isBlocked && !readOnly && (
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Always absent while blocked
                                                </p>
                                            )}
                                            {unmarked && (
                                                <p className="mt-1 text-xs font-medium text-amber-700">
                                                    Not marked
                                                </p>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}