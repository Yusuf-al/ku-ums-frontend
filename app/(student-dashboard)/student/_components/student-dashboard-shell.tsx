"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { StudentSidebar } from "./student-sidebar";
import { StudentHeader } from "./student-header";
import { useAuth } from "@/context/auth.context";
import LoadingScreen from "@/components/shared/LoadingScreen";
import { getPageTitle } from "@/lib/pageTitle";
import PageContainer from "@/components/shared/PageContainer";

export function StudentDashboardShell({ children }: { children: React.ReactNode }) {
  // All hooks first, before any conditional return
  const { isPending } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  if (isPending) {
    return <LoadingScreen message="Please wait while we securely verify your account." />;
  }

  const pageTitle = getPageTitle(pathname);

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <div className="flex min-h-screen">
        <StudentSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="min-w-0 flex-1">
          <StudentHeader pageTitle={pageTitle} onOpenSidebar={() => setSidebarOpen(true)} />
          <PageContainer>{children}</PageContainer>
        </div>
      </div>
    </div>
  );
}