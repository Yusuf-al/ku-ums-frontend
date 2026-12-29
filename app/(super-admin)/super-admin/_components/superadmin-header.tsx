"use client";

import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import NotificationBell from "@/components/shared/notifications/notification-bell";

interface SuperAdminHeaderProps {
    pageTitle: string;
    onOpenSidebar: () => void;
}

export function SuperAdminHeader({
    pageTitle,
    onOpenSidebar,
}: SuperAdminHeaderProps) {
    return (
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-border bg-card px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation"
                    className="lg:hidden"
                    onClick={onOpenSidebar}
                >
                    <Menu />
                </Button>

                <div>
                    <p className="text-xs text-muted-foreground">
                        Super Admin Portal / {pageTitle}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-foreground">
                        {pageTitle}
                    </p>
                </div>
            </div>

            <NotificationBell basePath="/super-admin/dashboard" />
        </header>
    );
}