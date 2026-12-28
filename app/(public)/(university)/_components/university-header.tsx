"use client";

import Link from "next/link";
import { LayoutDashboard, LogIn } from "lucide-react";

import ButtonLink from "@/components/shared/ButtonLink";
import { useAuth } from "@/context/auth.context";
import type { UserRole } from "@/types/user.types";
import { KU_LOGO } from "../../login/page";

const DASHBOARDS: Record<UserRole, string> = {
    STUDENT: "/student/dashboard",
    TEACHER: "/teacher/dashboard",
    STAFF: "/staff/dashboard",
    SUPER_ADMIN: "/super-admin/dashboard",
};

export default function UniversityHeader() {
    const { user, isPending } = useAuth();
    const dashboard = user && DASHBOARDS[user.role as UserRole];

    return (
        <header className="border-b border-border bg-card">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                <Link href="/schools" className="flex min-w-0 items-center gap-3">
                    <img src={KU_LOGO} alt="" className="h-11 w-9 object-contain" />
                    <span className="min-w-0">
                        <span className="block truncate font-bold text-foreground">Khulna University</span>
                        <span className="block text-xs text-muted-foreground">Schools and disciplines</span>
                    </span>
                </Link>

                {!isPending && (
                    <ButtonLink href={dashboard || "/login"} variant="outline" size="sm">
                        {dashboard ? <LayoutDashboard /> : <LogIn />}
                        {dashboard ? "Dashboard" : "Login"}
                    </ButtonLink>
                )}
            </div>
        </header>
    );
}
