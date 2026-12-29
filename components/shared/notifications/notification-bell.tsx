"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { Dialog } from "react-aria-components";

import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { useMarkNotificationRead, useUnreadNotificationCount } from "@/hooks/notification.hook";
import type { INotification } from "@/types/notification.types";
import NotificationPanel from "./notification-panel";

/** The same bell in every portal. `basePath` is the portal's dashboard. */
export default function NotificationBell({ basePath }: { basePath: string }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const { data: unreadCount = 0 } = useUnreadNotificationCount();
    const { mutate: markRead } = useMarkNotificationRead();

    const handleOpen = ({ id, link, isRead }: INotification) => {
        setIsOpen(false);
        if (!isRead) markRead(id);
        // It says that something changed, so nothing cached may be shown for it
        void queryClient.invalidateQueries();
        router.push(`${basePath}${link}`);
    };

    return (
        <PopoverTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
            <Button
                variant="outline"
                size="icon"
                className="relative text-muted-foreground"
                aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
            >
                <Bell className="size-[19px]" />
                {unreadCount > 0 && (
                    <span
                        aria-hidden
                        className="absolute -top-1.5 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-highlight px-1 text-[10px] font-bold tracking-normal text-white tabular-nums ring-2 ring-card"
                    >
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </Button>
            <Popover placement="bottom end" offset={8} className="w-[min(24rem,calc(100vw-2rem))] gap-0 overflow-hidden p-0">
                <Dialog className="outline-none">
                    <NotificationPanel onOpen={handleOpen} />
                </Dialog>
            </Popover>
        </PopoverTrigger>
    );
}
