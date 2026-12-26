"use client";

import { useState } from "react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { useReturnStudentResult } from "@/hooks/resultReview.hook";
import type { IReviewStudent } from "@/types/resultReview.types";

interface ReturnResultDialogProps {
    termId: string;
    student: IReviewStudent;
    onClose: () => void;
}

export default function ReturnResultDialog({ termId, student, onClose }: ReturnResultDialogProps) {
    const [resultIds, setResultIds] = useState<string[]>([]);
    const [remarks, setRemarks] = useState("");
    const { mutateAsync: returnResult, isPending } = useReturnStudentResult(termId);

    const toggle = (resultId: string) =>
        setResultIds((previous) =>
            previous.includes(resultId)
                ? previous.filter((id) => id !== resultId)
                : [...previous, resultId],
        );

    const handleConfirm = async () => {
        try {
            await returnResult({
                enrollmentId: student.enrollmentId,
                payload: { resultIds, remarks: remarks.trim() },
            });
            toast.success(`${student.name}'s result was returned to the teacher.`);
            onClose();
        } catch (error: any) {
            toast.error(error?.message ?? "Failed to return the result.");
        }
    };

    return (
        <ConfirmSubmitDialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            onConfirm={handleConfirm}
            isLoading={isPending}
            confirmDisabled={!resultIds.length || remarks.trim().length < 3}
            title={`Return ${student.name}'s result?`}
            description="The teacher can edit the selected courses and has to finalize them again."
            confirmText="Return to teacher"
        >
            <div className="space-y-4">
                <fieldset className="space-y-2">
                    <legend className="mb-2 text-sm font-medium">Courses to correct</legend>
                    {student.courses
                        .filter((course) => course.isFinalized && course.resultId)
                        .map((course) => (
                            <label
                                key={course.resultId}
                                className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm"
                            >
                                <input
                                    type="checkbox"
                                    checked={resultIds.includes(course.resultId!)}
                                    onChange={() => toggle(course.resultId!)}
                                    className="size-4 accent-primary"
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="font-medium">{course.courseCode}</span> {course.title}
                                </span>
                                <span className="tabular-nums text-muted-foreground">{course.totalMarks}</span>
                            </label>
                        ))}
                </fieldset>

                <label className="block text-sm font-medium">
                    What has to be corrected?
                    <textarea
                        value={remarks}
                        maxLength={500}
                        rows={3}
                        onChange={(event) => setRemarks(event.target.value)}
                        className="mt-2 w-full rounded-md border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-primary"
                    />
                </label>
            </div>
        </ConfirmSubmitDialog>
    );
}
