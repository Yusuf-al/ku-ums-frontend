import type { ReactNode } from "react";
import { StudentDashboardShell } from "../_components/student-dashboard-shell";


export default function StudentLayout({ children }: { children: ReactNode }) {
  return <StudentDashboardShell>{children}</StudentDashboardShell>;
}
