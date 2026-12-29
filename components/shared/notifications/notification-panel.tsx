"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PopoverTitle } from "@/components/ui/popover";
import { useMarkAllNotificationsRead, useNotifications } from "@/hooks/notification.hook";
import { getApiError } from "@/lib/profile.utils";
import type { INotification } from "@/types/notification.types";
import NotificationItem from "./notification-item";

function PanelText({ children }: { children: React.ReactNode }) {
    return <p className="px-4 py-10 text-center text-sm text-muted-foreground">{children}</p>;
}

interface Props {
    onOpen: (notification: INotification) => void;
}

export default function NotificationPanel({ onOpen }: Props) {
    const { data, isPending, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useNotifications();
    const { mutateAsync: markAllRead, isPending: isMarking } = useMarkAllNotificationsRead();

    const unreadCount = data?.pages[0]?.unreadCount ?? 0;
    // Something new shifts the pages: the same one can be at the end of one and
    // the start of the next until both are refetched
    const notifications = [
        ...new Map(data?.pages.flatMap((page) => page.data).map((item) => [item.id, item])).values(),
    ];

    const handleMarkAll = async () => {
        try {
            await markAllRead();
        } catch (markError) {
            toast.error(getApiError(markError));
        }
    };

    return (
        <>
            <div className="flex min-h-12 items-center justify-between gap-3 border-b py-1.5 pr-2 pl-4">
                <PopoverTitle slot="title" className="text-sm">
                    Notifications
                </PopoverTitle>
                {unreadCount > 0 && (
                    <Button variant="ghost" size="xs" isDisabled={isMarking} onClick={() => void handleMarkAll()}>
                        Mark all as read
                    </Button>
                )}
            </div>

            <div className="max-h-[min(26rem,65dvh)] overflow-y-auto">
                {isPending && (
                    <div className="space-y-3 p-4" role="status" aria-label="Loading notifications">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
                        ))}
                    </div>
                )}
                {error && !data && <PanelText>{getApiError(error)}</PanelText>}
                {data && !notifications.length && <PanelText>You have no notifications yet.</PanelText>}

                <ul className="divide-y">
                    {notifications.map((notification) => (
                        <li key={notification.id}>
                            <NotificationItem notification={notification} onOpen={onOpen} />
                        </li>
                    ))}
                </ul>

                {hasNextPage && (
                    <div className="border-t p-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full"
                            isDisabled={isFetchingNextPage}
                            onClick={() => void fetchNextPage()}
                        >
                            {isFetchingNextPage ? "Loading..." : "Show older"}
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}
