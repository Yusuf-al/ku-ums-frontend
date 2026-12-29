import { CheckCircle2, Circle, CircleDashed, Clock3, XCircle, type LucideIcon } from "lucide-react";

import { AUTHORITY_LABELS, DECISION_LABELS, getPost } from "@/lib/announcement.utils";
import { formatDateTime } from "@/lib/formateDate";
import type { AnnouncementDecision, IApprovalDecision } from "@/types/announcement.types";

const ICONS: Record<AnnouncementDecision, { icon: LucideIcon; className: string }> = {
    WAITING: { icon: Circle, className: "text-muted-foreground" },
    PENDING: { icon: Clock3, className: "text-amber-600" },
    APPROVED: { icon: CheckCircle2, className: "text-emerald-600" },
    REJECTED: { icon: XCircle, className: "text-red-600" },
    SKIPPED: { icon: CircleDashed, className: "text-muted-foreground" },
};

/** For the author and the approvers, never for recipients */
export default function ApprovalHistory({ steps }: { steps: IApprovalDecision[] }) {
    return (
        <section aria-label="Approval" className="rounded-xl border bg-card p-4">
            <h3 className="text-sm font-semibold">Approval</h3>
            <ol className="mt-3 space-y-3">
                {steps.map((step) => {
                    const { icon: Icon, className } = ICONS[step.decision];
                    const isOpen = step.decision === "PENDING" || step.decision === "WAITING";

                    return (
                        <li key={step.id} className="flex gap-3 text-sm">
                            <Icon className={`mt-0.5 size-4 shrink-0 ${className}`} />
                            <div className="min-w-0">
                                <p className="font-medium">
                                    {getPost(step)}
                                    {isOpen && step.approver && ` (${step.approver})`}
                                </p>
                                <p className="text-xs leading-5 text-muted-foreground">
                                    {DECISION_LABELS[step.decision]}
                                    {step.decidedBy && ` by ${step.decidedBy}`}
                                    {step.decidedAt && `, ${formatDateTime(step.decidedAt)}`}
                                    {isOpen &&
                                        step.standIn &&
                                        `. The post is vacant, so the ${AUTHORITY_LABELS[step.standIn]} decides`}
                                </p>
                                {step.remarks && <p className="mt-1 break-words">“{step.remarks}”</p>}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
