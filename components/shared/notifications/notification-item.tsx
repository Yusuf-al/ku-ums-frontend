import { formatDistanceToNow } from "date-fns";
import {
    CalendarClock,
    CircleCheck,
    CircleX,
    ClipboardList,
    GraduationCap,
    Megaphone,
    TriangleAlert,
    UserRoundCheck,
    type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { INotification, NotificationType } from "@/types/notification.types";

const ICONS: Record<NotificationType, LucideIcon> = {
    ANNOUNCEMENT_APPROVAL_NEEDED: UserRoundCheck,
    ANNOUNCEMENT_APPROVED: CircleCheck,
    ANNOUNCEMENT_REJECTED: CircleX,
    ANNOUNCEMENT_PUBLISHED: Megaphone,
    RESULTS_FINALIZED: GraduationCap,
    RESULTS_SUBMITTED: GraduationCap,
    RESULTS_PUBLISHED: GraduationCap,
    ASSESSMENT_CREATED: ClipboardList,
    ASSESSMENT_UPDATED: ClipboardList,
    EXAM_ROUTINE_PUBLISHED: CalendarClock,
    EXAM_ROUTINE_CHANGED: CalendarClock,
    REGISTRATION_OPENED: CalendarClock,
    REGISTRATION_APPROVED: CircleCheck,
    REGISTRATION_REJECTED: CircleX,
    STUDENT_ALERT: TriangleAlert,
    CLASS_CANCELLED: CircleX,
    CLASS_MOVED: CalendarClock,
    CLASS_RESTORED: CircleCheck,
};

interface Props {
    notification: INotification;
    onOpen: (notification: INotification) => void;
}

export default function NotificationItem({ notification, onOpen }: Props) {
    const { type, title, message, isRead, createdAt } = notification;
    // The backend may know a type that this version does not
    const Icon = ICONS[type] ?? Megaphone;

    return (
        <button
            type="button"
            onClick={() => onOpen(notification)}
            className={cn(
                "flex w-full cursor-pointer gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                !isRead && "bg-secondary/50"
            )}
        >
            <Icon className={cn("mt-0.5 size-4 shrink-0", isRead ? "text-muted-foreground" : "text-primary")} />
            <span className="min-w-0 flex-1">
                <span
                    className={cn(
                        "line-clamp-2 text-sm leading-5 text-foreground",
                        isRead ? "font-medium" : "font-semibold"
                    )}
                >
                    {title}
                </span>
                <span className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">{message}</span>
                <time dateTime={createdAt} className="mt-1 block text-[11px] text-muted-foreground">
                    {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
                </time>
            </span>
            {!isRead && (
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-highlight">
                    <span className="sr-only">Unread</span>
                </span>
            )}
        </button>
    );
}
