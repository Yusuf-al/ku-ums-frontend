"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SuperAdminSidebar } from "./superadmin-sidebar";
import { SuperAdminHeader } from "./superadmin-header";
import PageContainer from "@/components/shared/PageContainer";

interface Props {
    children: ReactNode;
}

function getPageTitle(pathname: string) {
    if (pathname === "/super-admin/dashboard") return "Dashboard";

    if (pathname.includes("/my-profile")) return "My Profile";

    if (pathname.includes("/exam-routine")) return "Exam Routine";

    if (pathname.includes("/result-publication")) return "Result Publication";

    if (pathname.includes("/create-staff")) return "Create Staff";

    if (pathname.includes("/manage-staff")) return "Manage Staff";

    if (pathname.includes("/staff-profile")) return "Staff Profile";

    if (pathname.includes("/authority")) return "Authority Management";

    if (pathname.includes("/university-structure")) {
        return "University Structure";
    }

    if (pathname.includes("/students")) return "Students";

    if (pathname.includes("/teachers")) return "Teachers";

    if (pathname.includes("/academic-management")) {
        return "Academic Management";
    }

    if (pathname.includes("/announcements")) return "Announcements";

    if (pathname.includes("/audit-logs")) return "Audit Logs";

    if (pathname.includes("/settings")) return "Settings";

    return "Dashboard";
}

export function SuperAdminDashboardShell({ children }: Props) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-canvas lg:flex">
            <SuperAdminSidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="min-w-0 flex-1">
                <SuperAdminHeader
                    pageTitle={getPageTitle(pathname)}
                    onOpenSidebar={() => setSidebarOpen(true)}
                />

                <PageContainer>{children}</PageContainer>
            </div>
        </div>
    );
}