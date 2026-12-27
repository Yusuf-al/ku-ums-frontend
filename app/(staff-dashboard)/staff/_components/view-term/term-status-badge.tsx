
import type { TermStatus } from "@/types/term.types";
import { formatStatus } from "@/lib/formatStatus";

const statusStyles: Record<TermStatus, string> = {
    PLANNED: "bg-muted text-foreground",
    REGISTRATION_OPEN: "bg-secondary text-primary",
    IN_PROGRESS: "bg-emerald-100 text-emerald-700",
    COMPLETED: "bg-purple-100 text-purple-700",
    CANCELLED: "bg-red-100 text-red-700",
};

export default function TermStatusBadge({
    status,
}: {
    status: TermStatus;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
        >
            {formatStatus(status)}
        </span>
    );
}
