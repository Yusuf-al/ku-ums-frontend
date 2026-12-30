"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { TeacherSidebar } from "./teacher-sidebar";
import { TeacherHeader } from "./teacher-header";
import { getPageTitle } from "@/lib/pageTitle";
import PageContainer from "@/components/shared/PageContainer";

export function TeacherDashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const pageTitle = getPageTitle(pathname);

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <div className="flex min-h-screen">
        <TeacherSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="min-w-0 flex-1">
          <TeacherHeader
            pageTitle={pageTitle}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
          <PageContainer>{children}</PageContainer>
        </div>
      </div>
    </div>
  );
}
