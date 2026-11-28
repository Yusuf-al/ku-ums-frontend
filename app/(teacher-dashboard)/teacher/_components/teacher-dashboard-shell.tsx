"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { TeacherSidebar } from "./teacher-sidebar";
import { TeacherHeader } from "./teacher-header";

export function TeacherDashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const currentPage = pathname.split("/").filter(Boolean).at(-1) ?? "teacher";
  const pageTitle =
    currentPage === "teacher" ? "Dashboard" :
    currentPage.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");

  return (
    <div className="min-h-screen bg-[#F6F9FC] text-slate-800">
      <div className="flex min-h-screen">
        <TeacherSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="min-w-0 flex-1">
          <TeacherHeader
            pageTitle={pageTitle}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
