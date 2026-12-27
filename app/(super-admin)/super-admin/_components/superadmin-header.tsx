"use client";

import {
    Bell,
    Menu,
    Search,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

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

            <div className="flex items-center gap-3 sm:gap-4">
                <div className="hidden items-center gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2 md:flex">
                    <Search size={16} className="text-muted-foreground/70" />
                    <span className="text-xs text-muted-foreground/70">
                        Search university records...
                    </span>
                </div>

                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative border border-border p-2.5 transition-colors hover:bg-secondary text-muted-foreground"
                >
                    <Bell size={19} />
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-highlight ring-2 ring-white" />
                </button>

                <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-secondary text-xs font-semibold text-primary">
                        SA
                    </AvatarFallback>
                </Avatar>
            </div>
        </header>
    );
}