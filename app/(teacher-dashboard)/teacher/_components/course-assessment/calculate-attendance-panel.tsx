"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, Loader2, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCalculateCourseAttendance } from "@/hooks/attendance.hook";
import { useInputCourseAssessmentMarks } from "@/hooks/ca.hook";
import type { AssessmentStudent, IMarkInput } from "@/types/ca.types";

import AttendanceReviewDialog, { type ReviewRow } from "./attendance-review-dialog";

interface Props {
    assessmentId: string;
    offeredCourseId: string;
    maxMarks: number;
    assessmentStatus: string;
    students: AssessmentStudent[];
}

const toNumberOrNull = (value: unknown) =>
    value === null || value === undefined || value === "" ? null : Number(value);

export default function CalculateAttendancePanel({
    assessmentId,
    offeredCourseId,
    maxMarks,
    assessmentStatus,
    students,
}: Props) {
    const [open, setOpen] = useState(false);
    const isEditable = assessmentStatus?.toUpperCase() === "IN_PROGRESS";

    const {
        mutateAsync: calculate,
        isPending: isCalculating,
        data: response,
    } = useCalculateCourseAttendance();

    // Same hook + payload the existing marks table uses -> no new submission flow
    const { mutateAsync: saveMarks, isPending: isSaving } =
        useInputCourseAssessmentMarks(assessmentId);

    const result = response?.data;
    const attendanceMax = result?.summary.maxAttendanceMarks || 10;

    const rows = useMemo<ReviewRow[]>(() => {
        if (!result) return [];

        const byStudentId = new Map(students.map((s) => [s.studentId, s]));
        const scale = maxMarks / attendanceMax;

        return result.students.map((attendance: any) => {
            const student = byStudentId.get(attendance.studentId);
            const marks = Math.min(
                maxMarks,
                Number((attendance.attendanceMarks * scale).toFixed(2))
            );
            const currentMarks = toNumberOrNull(student?.marksObtained);

            const skipReason: ReviewRow["skipReason"] = !student
                ? "NOT_IN_ASSESSMENT"
                : student.isFinalized
                    ? "FINALIZED"
                    : null;

            return {
                attendance,
                marks,
                currentMarks,
                skipReason,
                willApply: skipReason === null && currentMarks !== marks,
            };
        });
    }, [result, students, maxMarks, attendanceMax]);

    const handleCalculate = async () => {
        try {
            await calculate(offeredCourseId);
            setOpen(true);
        } catch (error) {
            console.error("Calculate attendance error:", error);
            toast.error("Failed to calculate attendance.");
        }
    };

    const handleConfirm = async () => {
        const byStudentId = new Map(students.map((s) => [s.studentId, s]));

        const marks: IMarkInput[] = rows
            .filter((row) => row.willApply)
            .map(({ attendance, marks }) => {
                const existingRemarks = byStudentId.get(attendance.studentId)?.remarks;

                return {
                    studentId: attendance.studentId,
                    marksObtained: marks,
                    // keep a teacher-written remark; otherwise leave an audit hint
                    remarks:
                        existingRemarks?.trim() ||
                        `Attendance: ${attendance.totalPresent}/${attendance.totalConductedLectures} (${attendance.attendancePercentage}%)`,
                };
            });

        try {
            await saveMarks({ marks });

            toast.success("Attendance marks applied successfully.");
            setOpen(false);
        } catch (error) {
            console.error("Apply attendance marks error:", error);
            toast.error("Failed to apply attendance marks.");
        }
    };

    return (
        <>
            <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                            <CalendarCheck className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">Attendance marks</h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Calculate marks for every student from this course&apos;s attendance
                                records, review them, then apply to the table below.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {!isEditable && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                                <Lock className="size-3.5" />
                                Available while the assessment is In Progress
                            </span>
                        )}

                        <Button
                            onClick={handleCalculate}
                            isDisabled={!isEditable || isCalculating}
                            className="bg-[#075477] hover:bg-[#0088C2]"
                        >
                            {isCalculating ? (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            ) : (
                                <CalendarCheck className="mr-2 size-4" />
                            )}
                            Calculate Attendance
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {result && (
                <AttendanceReviewDialog
                    open={open}
                    onOpenChange={setOpen}
                    rows={rows}
                    maxMarks={maxMarks}
                    attendanceMaxMarks={attendanceMax}
                    averageAttendance={result.summary.averageAttendancePercentage}
                    onConfirm={handleConfirm}
                    isSaving={isSaving}
                />
            )}
        </>
    );
}