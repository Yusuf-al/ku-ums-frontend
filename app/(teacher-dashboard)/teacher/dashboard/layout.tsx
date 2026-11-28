import type { ReactNode } from "react";
import { TeacherDashboardShell } from "../_components/teacher-dashboard-shell";


export default function TeacherLayout({ children }: { children: ReactNode }) {
  return <TeacherDashboardShell>{children}</TeacherDashboardShell>;
}
