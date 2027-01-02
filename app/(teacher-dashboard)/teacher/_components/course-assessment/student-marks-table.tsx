"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, Lock, Save, UsersRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
// Adjust to where your shared component lives


import { useInputCourseAssessmentMarks } from "@/hooks/ca.hook";
import type { AssessmentStudent, IMarkInput } from "@/types/ca.types";
import type { AssessmentSection } from "@/types/assesment.types";
import { WEIGHTS } from "@/types/result.types";
import { isSectionExempt } from "@/lib/assesment.utils";
import { buildAssessmentSheet, countMissingMarks } from "@/lib/markSheets";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import StudentAvatar from "@/components/shared/StudentAvatar";
import DownloadSheetButton from "../download-sheet-button";
import SectionBadge from "./section-badge";
import { Button } from "@/components/ui/button";
import ButtonLink from "@/components/shared/ButtonLink";


interface Props {
    assessmentId: string;
    offeredCourseId: string;
    assessmentName: string;
    type: string;
    section: AssessmentSection | null;
    maxMarks: number;
    /** Marks can only be edited while the assessment is IN_PROGRESS */
    assessmentStatus: string;
    students: AssessmentStudent[];
    /** Shows the answers of each student */
    hasQuiz: boolean;
}

const LOCK_MESSAGES: Record<string, string> = {
    PLANNED:
        "This assessment is still planned. Marks can only be entered once its status is In Progress.",
    COMPLETED: "This assessment is completed. Marks and remarks can no longer be changed.",
    CANCELLED: "This assessment is cancelled. Marks and remarks cannot be changed.",
};

interface Row {
    marks: string;
    remarks: string;
}

/** Server values -> input values */
const toRow = (student: AssessmentStudent): Row => ({
    marks:
        student.marksObtained === null || student.marksObtained === undefined
            ? ""
            : String(Number(student.marksObtained)),
    remarks: student.remarks ?? "",
});

const toRows = (students: AssessmentStudent[]) =>
    Object.fromEntries(students.map((student) => [student.studentId, toRow(student)]));

export default function StudentMarksTable({
    assessmentId,
    offeredCourseId,
    assessmentName,
    type,
    section,
    maxMarks,
    assessmentStatus,
    students,
    hasQuiz,
}: Props) {
    const status = assessmentStatus?.toUpperCase();
    const isEditable = status === "IN_PROGRESS";
    const isSectional = !isSectionExempt(type);
    const [rows, setRows] = useState<Record<string, Row>>(() => toRows(students));
    const [confirmOpen, setConfirmOpen] = useState(false);

    const { mutateAsync: saveMarks, isPending } =
        useInputCourseAssessmentMarks(assessmentId);

    // After a save the data is refetched -> start from the saved values again
    useEffect(() => {
        setRows(toRows(students));
    }, [students]);

    const updateRow = (studentId: string, patch: Partial<Row>) =>
        setRows((current) => ({
            ...current,
            [studentId]: { ...current[studentId], ...patch },
        }));

    /** Error message for a marks input (empty is allowed) */
    const getError = (value: string) => {
        if (value === "") return null;

        const number = Number(value);
        if (!Number.isFinite(number) || number < 0) return "Invalid marks";
        if (number > maxMarks) return `Max ${maxMarks}`;
        return null;
    };

    // Only students whose marks or remarks were edited are sent
    const changedStudents = useMemo(
        () =>
            students.filter((student) => {
                if (!isEditable || student.isFinalized) return false;

                const initial = toRow(student);
                const current = rows[student.studentId] ?? initial;

                return (
                    current.marks !== initial.marks || current.remarks !== initial.remarks
                );
            }),
        [students, rows, isEditable]
    );

    const hasErrors = students.some(
        (student) => getError(rows[student.studentId]?.marks ?? "") !== null
    );

    // The sheet holds the saved marks, so it waits for every mark to be saved
    const missingMarks = countMissingMarks(students);
    const canDownload = missingMarks === 0 && changedStudents.length === 0;

    const handleConfirm = async () => {
        const marks: IMarkInput[] = changedStudents.map((student) => {
            const row = rows[student.studentId];

            return {
                studentId: student.studentId,
                marksObtained: row.marks === "" ? null : Number(row.marks),
                remarks: row.remarks.trim() || null,
            };
        });

        try {
            await saveMarks({ marks });

            toast.success("Marks saved successfully.");
            setConfirmOpen(false);
        } catch (error) {
            console.error("Save marks error:", error);
            toast.error("Failed to save marks.");
        }
    };

    return (
        <>
            <Card className="gap-0 py-0">
                <CardContent className="p-0">
                    {/* Heading */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-secondary p-2.5 text-primary">
                                <UsersRound className="h-5 w-5" />
                            </div>

                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="font-bold text-foreground">Student marks</h2>
                                    <SectionBadge type={type} section={section} />
                                </div>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {students.length} student{students.length === 1 ? "" : "s"} ·
                                    out of {maxMarks}
                                    {isSectional &&
                                        ` · scaled to ${WEIGHTS.ASSESSMENT}, best of the section counts`}
                                </p>
                                {students.length > 0 && !canDownload && (
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {changedStudents.length > 0
                                            ? "Save your changes to download the marks sheet."
                                            : `The marks sheet can be downloaded once all marks are entered (${missingMarks} missing).`}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {students.length > 0 && (
                                <DownloadSheetButton
                                    offeredCourseId={offeredCourseId}
                                    label="Download marks sheet"
                                    description={`Marks of all ${students.length} students in "${assessmentName}".`}
                                    isDisabled={!canDownload || isPending}
                                    buildSheet={(course) =>
                                        buildAssessmentSheet(
                                            course,
                                            { name: assessmentName, type, section, maxMarks },
                                            students
                                        )
                                    }
                                />
                            )}

                            <Button
                                type="button"
                                onClick={() => setConfirmOpen(true)}
                                isDisabled={
                                    !isEditable ||
                                    changedStudents.length === 0 ||
                                    hasErrors ||
                                    isPending
                                }
                            >
                                {isPending ? (
                                    <Loader2 className="animate-spin" />
                                ) : (
                                    <Save />
                                )}
                                Save marks
                                {changedStudents.length > 0 && ` (${changedStudents.length})`}
                            </Button>
                        </div>
                    </div>

                    {/* Locked notice */}
                    {!isEditable && (
                        <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm font-medium text-amber-800 sm:px-6">
                            <Lock className="mt-0.5 size-4 shrink-0" />
                            {LOCK_MESSAGES[status] ??
                                "Marks can only be entered while the assessment is In Progress."}
                        </div>
                    )}

                    {students.length === 0 ? (
                        <div className="p-8 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground/70">
                                <UsersRound className="h-5 w-5" />
                            </div>
                            <p className="mt-3 text-sm font-semibold text-foreground">
                                No students enrolled
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Students will appear here once they register for this course.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] border-collapse text-sm">
                                <thead className="border-b border-border bg-muted/50">
                                    <tr>
                                        <th className={headCell}>#</th>
                                        <th className={headCell}>Student</th>
                                        <th className={headCell}>UID</th>
                                        <th className={headCell}>Marks</th>
                                        {isSectional && (
                                            <th className={headCell}>Scaled /{WEIGHTS.ASSESSMENT}</th>
                                        )}
                                        <th className={headCell}>Remarks</th>
                                        <th className={headCell}>Status</th>
                                        {hasQuiz && <th className={`${headCell} pl-2`}>Answers</th>}
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-border">
                                    {students.map((student, index) => {
                                        const row = rows[student.studentId] ?? toRow(student);
                                        const error = getError(row.marks);
                                        const hasSavedMarks =
                                            student.marksObtained !== null &&
                                            student.marksObtained !== undefined;

                                        return (
                                            <tr
                                                key={student.studentId}
                                                className="transition-colors hover:bg-muted/50"
                                            >
                                                <td className="px-5 py-3 text-xs font-semibold text-muted-foreground/70">
                                                    {index + 1}
                                                </td>

                                                <td className="px-5 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <StudentAvatar
                                                            name={student.name}
                                                            image={student.profileImage}
                                                        />
                                                        <span className="font-semibold text-foreground">
                                                            {student.name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                                                    {student.uid}
                                                </td>

                                                <td className="px-5 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            max={maxMarks}
                                                            step="any"
                                                            placeholder="—"
                                                            aria-label={`Marks for ${student.name}`}
                                                            aria-invalid={error !== null}
                                                            disabled={!isEditable || student.isFinalized}
                                                            value={row.marks}
                                                            onChange={(event) =>
                                                                updateRow(student.studentId, {
                                                                    marks: event.target.value,
                                                                })
                                                            }
                                                            className={`w-24 ${error ? "border-destructive" : ""}`}
                                                        />
                                                        <span className="text-xs text-muted-foreground/70">
                                                            / {maxMarks}
                                                        </span>
                                                    </div>

                                                    {error && (
                                                        <p className="mt-1 text-xs font-medium text-destructive">
                                                            {error}
                                                        </p>
                                                    )}
                                                </td>

                                                {isSectional && (
                                                    <td className="px-5 py-3 font-semibold text-foreground">
                                                        {row.marks === "" || error
                                                            ? "—"
                                                            : (
                                                                (Number(row.marks) * WEIGHTS.ASSESSMENT) /
                                                                maxMarks
                                                            ).toFixed(2)}
                                                    </td>
                                                )}

                                                <td className="px-5 py-3">
                                                    <Input
                                                        placeholder="Optional remarks"
                                                        aria-label={`Remarks for ${student.name}`}
                                                        disabled={!isEditable || student.isFinalized}
                                                        value={row.remarks}
                                                        onChange={(event) =>
                                                            updateRow(student.studentId, {
                                                                remarks: event.target.value,
                                                            })
                                                        }
                                                        className={hasQuiz ? "min-w-[120px]" : "min-w-[200px]"}
                                                    />
                                                </td>

                                                <td className="px-5 py-3">
                                                    {student.isFinalized ? (
                                                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground ring-1 ring-inset ring-slate-500/25">
                                                            <Lock className="size-3" />
                                                            Finalized
                                                        </span>
                                                    ) : hasSavedMarks ? (
                                                        <span className="inline-flex whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/25">
                                                            Saved
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-inset ring-amber-600/25">
                                                            Pending
                                                        </span>
                                                    )}
                                                </td>

                                                {hasQuiz && (
                                                    <td className="whitespace-nowrap py-3 pl-2 pr-5">
                                                        {student.quizAttemptStatus === "SUBMITTED" ? (
                                                            <ButtonLink
                                                                size="sm"
                                                                variant="outline"
                                                                href={`/teacher/dashboard/courses/assessment/${assessmentId}/answers/${student.studentId}`}
                                                                aria-label={`View answers of ${student.name}`}
                                                            >
                                                                View answers
                                                            </ButtonLink>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">
                                                                {student.quizAttemptStatus === "IN_PROGRESS"
                                                                    ? "Taking the quiz"
                                                                    : "Not taken"}
                                                            </span>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <ConfirmSubmitDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                onConfirm={handleConfirm}
                isLoading={isPending}
                title="Confirm Marks Submission"
                description={`You are about to save marks for ${changedStudents.length} student${changedStudents.length === 1 ? "" : "s"
                    } in "${assessmentName}". Please check the values before confirming.`}
                confirmText="Confirm & Save Marks"
            />
        </>
    );
}

const headCell =
    "px-5 py-3.5 text-left text-[11px] font-bold text-muted-foreground";