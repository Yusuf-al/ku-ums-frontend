
import type { TermStatus } from "@/types/term.types";

const statusStyles: Record<TermStatus, string> = {
    PLANNED: "bg-slate-100 text-slate-700",
    REGISTRATION_OPEN: "bg-blue-100 text-blue-700",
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
            {status.replaceAll("_", " ")}
        </span>
    );
}
