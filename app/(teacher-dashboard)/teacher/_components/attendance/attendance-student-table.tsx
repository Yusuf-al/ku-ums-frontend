"use client";

import { CheckCheck, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import type {

    AttendanceStatus,
} from "@/types/attendance.types";
import { AssignedCourseStudent } from "@/types/student.type";

interface AttendanceStudentTableProps {
    students: AssignedCourseStudent[];
    attendance: Record<string, AttendanceStatus>;
    onStatusChange: (
        studentId: string,
        status: AttendanceStatus
    ) => void;
    onMarkAllPresent: () => void;
    /** Saved attendance: show statuses as plain badges, no controls. */
    readOnly?: boolean;
}

const ATTENDANCE_OPTIONS: {
    value: AttendanceStatus;
    label: string;
}[] = [
        { value: "NOT_MARKED", label: "Not Marked" },
        { value: "PRESENT", label: "Present" },
        { value: "ABSENT", label: "Absent" },
    ];

const STATUS_BADGE_STYLES: Partial<Record<AttendanceStatus, string>> = {
    PRESENT: "bg-green-500/10 text-green-700",
    ABSENT: "bg-red-500/10 text-red-700",
};

const getStatusLabel = (status: AttendanceStatus) =>
    ATTENDANCE_OPTIONS.find((option) => option.value === status)?.label ??
    status.charAt(0) + status.slice(1).toLowerCase().replaceAll("_", " ");

export default function AttendanceStudentTable({
    students,
    attendance,
    onStatusChange,
    onMarkAllPresent,
    readOnly = false,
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
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onMarkAllPresent}
                    >
                        <CheckCheck className="mr-2 h-4 w-4" />
                        Mark All as Present
                    </Button>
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
                                    Admission Session
                                </th>

                                <th className="px-4 py-3 text-left font-semibold">
                                    Attendance Status
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">
                            {students.map((item, index) => {
                                const student = item.registration.student;
                                const status = attendance[student.id] ?? "NOT_MARKED";

                                return (
                                    <tr
                                        key={student.id}
                                        className="transition-colors hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3">
                                            {index + 1}
                                        </td>

                                        <td className="px-4 py-3 font-medium">
                                            {student.studentId}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="font-medium">
                                                {student.user.name}
                                            </div>

                                            <div className="text-xs text-muted-foreground">
                                                {student.user.email}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            {student.admissionSession}
                                        </td>

                                        <td className="px-4 py-3">
                                            {readOnly ? (
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_BADGE_STYLES[status] ??
                                                        "bg-yellow-500/10 text-yellow-700"
                                                        }`}
                                                >
                                                    {getStatusLabel(status)}
                                                </span>
                                            ) : (
                                                <select
                                                    className="h-9 min-w-32 rounded-md border bg-background px-3 text-sm"
                                                    value={status}
                                                    onChange={(event) =>
                                                        onStatusChange(
                                                            student.id,
                                                            event.target.value as AttendanceStatus
                                                        )
                                                    }
                                                >
                                                    {ATTENDANCE_OPTIONS.map(
                                                        (option) => (
                                                            <option
                                                                key={option.value}
                                                                value={option.value}
                                                            >
                                                                {option.label}
                                                            </option>
                                                        )
                                                    )}
                                                </select>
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