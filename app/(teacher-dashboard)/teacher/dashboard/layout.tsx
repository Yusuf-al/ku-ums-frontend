import type { ReactNode } from "react";
import { TeacherDashboardShell } from "../_components/teacher-dashboard-shell";
import AuthGuard from "@/components/shared/AuthGuard";
import RoleGuard from "@/components/shared/RoleGuard";


export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <RoleGuard roles={["TEACHER"]}>
        <TeacherDashboardShell>{children}</TeacherDashboardShell>
      </RoleGuard>
    </AuthGuard>
  );
}
