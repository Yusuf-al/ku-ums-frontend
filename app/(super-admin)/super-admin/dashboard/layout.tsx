import type { ReactNode } from "react";
import { SuperAdminDashboardShell } from "../_components/superadmin-dashboard-shell";


export default function SuperAdminLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <SuperAdminDashboardShell>
            {children}
        </SuperAdminDashboardShell>
    );
}