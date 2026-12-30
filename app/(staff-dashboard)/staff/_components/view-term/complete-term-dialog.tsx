"use client";

import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { useCompleteTerm, useTermCompletionCheck } from "@/hooks/term.hook";
import { getApiError } from "@/lib/profile.utils";
import type { ICompletedTerm, ITerm } from "@/types/term.types";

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
            const { data } = (await completeTerm(term.id)) as { data: ICompletedTerm };
            toast.success(`${term.name} is completed. Its courses can be offered again.`);
            if (data.chatFiles.failed) {
                toast.warning(
                    `${data.chatFiles.failed} uploaded chat file(s) could not be deleted from Cloudinary. Their names are in the server log.`,
                );
            }
            onClose();
        } catch (err) {
            toast.error(getApiError(err, "Failed to complete the term."));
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
            description="This ends the term for everyone. Chats, registration requests, result reviews and all other working data are permanently deleted. Published student results are kept."
            confirmText="Complete term"
        >
            {isPending && (
                <p className="text-sm text-muted-foreground">Checking the term...</p>
            )}

            {error && <p className="text-sm text-red-600">{getApiError(error)}</p>}

            {check && !check.canComplete && (
                <ul className="space-y-1 rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">
                    {check.blockers.map((blocker) => (
                        <li key={blocker}>{blocker}.</li>
                    ))}
                </ul>
            )}

            {check?.canComplete && (
                <div className="grid max-h-[50vh] gap-3 overflow-y-auto text-sm sm:grid-cols-2">
                    <Summary
                        title="Permanently deleted"
                        className="border-red-200 bg-red-50 text-red-800"
                        items={[
                            [check.willDelete.chatGroups, "chat groups"],
                            [check.willDelete.chatMessages, "chat messages"],
                            [check.willDelete.chatFiles, "uploaded chat files"],
                            [check.willDelete.registrations, "registration requests"],
                            [check.willDelete.resultReviews, "result reviews"],
                            [check.willDelete.offeredCourses, "offered courses"],
                            [check.willDelete.classSchedules, "class schedules"],
                            [check.willDelete.classSessions, "class sessions with attendance"],
                            [check.willDelete.examSessions, "exam sessions"],
                            [check.willDelete.assessments, "assessments with raw marks"],
                            [check.willDelete.studentAlerts, "reminders sent to students"],
                            ["All", "data of the attendance and performance report"],
                        ]}
                    />
                    <Summary
                        title="Kept"
                        className="border-emerald-200 bg-emerald-50 text-emerald-800"
                        items={[
                            [check.willKeep.publishedResults, "published course results"],
                            ["All", "term GPA, CGPA and credits"],
                            ...(check.willKeep.paymentSlips !== undefined
                                ? ([
                                    [check.willKeep.paymentSlips, "payment slips of students"],
                                ] as [number, string][])
                                : []),
                            ["All", "students, teachers, staff and courses"],
                        ]}
                    />
                    <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">
                        This cannot be undone. Make a database backup first if you may need any of it.
                    </p>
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
