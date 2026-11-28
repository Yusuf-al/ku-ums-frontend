import type { ReactNode } from "react";
import { StaffDashboardShell } from "../_components/staff-dashboard-shell";
import AuthGuard from "@/components/shared/AuthGuard";
import RoleGuard from "@/components/shared/RoleGuard";


export default function StaffLayout({ children }: { children: ReactNode }) {
  return <AuthGuard>
    <RoleGuard roles={['STAFF']}>
      <StaffDashboardShell>{children}</StaffDashboardShell>;
    </RoleGuard>
  </AuthGuard>
}
