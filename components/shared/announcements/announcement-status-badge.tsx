import { ANNOUNCEMENT_STATUS } from "@/lib/announcement.utils";
import type { AnnouncementStatus } from "@/types/announcement.types";

export default function AnnouncementStatusBadge({ status }: { status: AnnouncementStatus }) {
    const { label, className } = ANNOUNCEMENT_STATUS[status];
    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
            {label}
        </span>
    );
}
