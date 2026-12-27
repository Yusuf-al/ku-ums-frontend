import { REQUEST_STATUS } from "@/lib/profile.utils";
import type { ChangeRequestStatus } from "@/types/profile.types";

export default function RequestStatusBadge({ status }: { status: ChangeRequestStatus }) {
    const { label, className } = REQUEST_STATUS[status];
    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
            {label}
        </span>
    );
}
