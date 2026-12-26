"use client";

import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { useCompleteTerm, useTermCompletionCheck } from "@/hooks/term.hook";
import type { ITerm } from "@/types/term.types";

interface CompleteTermDialogProps {
    term: ITerm;
    onClose: () => void;
}

/** Shows what is deleted and kept before a super admin completes a term */
export default function CompleteTermDialog({ term, onClose }: CompleteTermDialogProps) {
    const { data: check, isPending, error } = useTermCompletionCheck(term.id);
    const { mutateAsync: completeTerm, isPending: isCompleting } = useCompleteTerm();

    const handleConfirm = async () => {
        try {
            await completeTerm(term.id);
            toast.success(`${term.name} is completed. Its courses can be offered again.`);
            onClose();
        } catch (err: any) {
            toast.error(err?.message ?? "Failed to complete the term.");
        }
    };

    return (
        <ConfirmSubmitDialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            onConfirm={handleConfirm}
            isLoading={isCompleting}
            confirmDisabled={!check?.canComplete}
            title={`Complete ${term.name}?`}
            description="This ends the term for everyone and cannot be undone."
            confirmText="Complete term"
        >
            {isPending && (
                <p className="text-sm text-muted-foreground">Checking the term...</p>
            )}

            {error && <p className="text-sm text-red-600">{error.message}</p>}

            {check && !check.canComplete && (
                <ul className="space-y-1 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">
                    {check.blockers.map((blocker) => (
                        <li key={blocker}>{blocker}.</li>
                    ))}
                </ul>
            )}

            {check?.canComplete && (
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                    <Summary
                        title="Deleted"
                        className="border-red-200 bg-red-50 text-red-800"
                        items={[
                            [check.willDelete.offeredCourses, "offered courses"],
                            [check.willDelete.classSchedules, "class schedules"],
                            [check.willDelete.classSessions, "class sessions with attendance"],
                            [check.willDelete.examSessions, "exam sessions"],
                            [check.willDelete.assessments, "assessments with raw marks"],
                        ]}
                    />
                    <Summary
                        title="Kept"
                        className="border-emerald-200 bg-emerald-50 text-emerald-800"
                        items={[
                            [check.willKeep.publishedResults, "published course results"],
                            [check.willKeep.archivedChatGroups, "chat groups, archived"],
                            ["All", "enrollments, GPA and CGPA"],
                        ]}
                    />
                </div>
            )}
        </ConfirmSubmitDialog>
    );
}

function Summary({
    title,
    className,
    items,
}: {
    title: string;
    className: string;
    items: [number | string, string][];
}) {
    return (
        <div className={`rounded-lg border p-3 ${className}`}>
            <p className="font-semibold">{title}</p>
            <ul className="mt-1.5 space-y-1 text-xs leading-5">
                {items.map(([count, label]) => (
                    <li key={label}>
                        <span className="font-semibold tabular-nums">{count}</span> {label}
                    </li>
                ))}
            </ul>
        </div>
    );
}
