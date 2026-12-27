import type { ReactNode } from "react";
import { StudentDashboardShell } from "../_components/student-dashboard-shell";
import AuthGuard from "@/components/shared/AuthGuard";
import RoleGuard from "@/components/shared/RoleGuard";


export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <RoleGuard roles={["STUDENT"]}>
        <StudentDashboardShell>{children}</StudentDashboardShell>
      </RoleGuard>
    </AuthGuard>
  );
}
