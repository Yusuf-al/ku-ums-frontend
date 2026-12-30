"use client";

import { useState } from "react";
import { Ban, CircleCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { useUpdateStudentStatus } from "@/hooks/use-student";
import { getApiError } from "@/lib/profile.utils";

interface Props {
    student: { id: string; name: string; status: string };
    size?: "default" | "sm";
}

/** For staff of the student's discipline. Only active students can be blocked. */
export default function BlockStudentButton({ student, size = "default" }: Props) {
    const [open, setOpen] = useState(false);
    const { mutateAsync: updateStatus, isPending } = useUpdateStudentStatus();

    const isBlocked = student.status === "BLOCKED";
    if (!isBlocked && student.status !== "ACTIVE") return null;

    const label = isBlocked ? "Unblock" : "Block";

    const handleConfirm = async () => {
        try {
            await updateStatus({
                studentId: student.id,
                status: isBlocked ? "ACTIVE" : "BLOCKED",
            });
            toast.success(`${student.name} is ${isBlocked ? "no longer blocked" : "now blocked"}.`);
        } catch (error) {
            toast.error(getApiError(error, `Failed to ${label.toLowerCase()} the student.`));
        }
        setOpen(false);
    };

    return (
        <>
            <Button
                type="button"
                variant={isBlocked ? "outline" : "danger"}
                size={size}
                aria-label={`${label} ${student.name}`}
                onClick={() => setOpen(true)}
            >
                {isBlocked ? <CircleCheck /> : <Ban />}
                {label}
            </Button>

            <ConfirmSubmitDialog
                open={open}
                onOpenChange={setOpen}
                onConfirm={handleConfirm}
                isLoading={isPending}
                title={`${label} ${student.name}?`}
                description={
                    isBlocked
                        ? "Teachers can mark this student present again from the next class. Absences recorded while blocked stay."
                        : "This student will be recorded absent in every class and cannot register for a term until you unblock them."
                }
                confirmText={label}
            />
        </>
    );
}
