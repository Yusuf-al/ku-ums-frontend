import type { ReactNode } from "react";
import { SuperAdminDashboardShell } from "../_components/superadmin-dashboard-shell";
import AuthGuard from "@/components/shared/AuthGuard";
import RoleGuard from "@/components/shared/RoleGuard";


export default function SuperAdminLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <AuthGuard>
            <RoleGuard roles={["SUPER_ADMIN"]}>
                <SuperAdminDashboardShell>{children}</SuperAdminDashboardShell>
            </RoleGuard>
        </AuthGuard>
    );
}