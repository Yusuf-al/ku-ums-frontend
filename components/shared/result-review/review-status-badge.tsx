import {
    DisciplineReviewStatus,
    ResultReviewStatus,
} from "@/types/resultReview.types";

const styles: Record<ResultReviewStatus | DisciplineReviewStatus, { label: string; className: string }> = {
    PENDING: { label: "To review", className: "bg-slate-100 text-slate-700" },
    IN_REVIEW: { label: "In review", className: "bg-slate-100 text-slate-700" },
    APPROVED: { label: "Approved", className: "bg-emerald-100 text-emerald-700" },
    SUBMITTED: { label: "Submitted", className: "bg-emerald-100 text-emerald-700" },
    RETURNED: { label: "Returned", className: "bg-amber-100 text-amber-800" },
};

export default function ReviewStatusBadge({
    status,
}: {
    status: ResultReviewStatus | DisciplineReviewStatus;
}) {
    const { label, className } = styles[status];
    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
            {label}
        </span>
    );
}
