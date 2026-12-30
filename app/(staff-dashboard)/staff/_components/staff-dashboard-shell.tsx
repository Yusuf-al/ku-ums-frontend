"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { StaffSidebar } from "./staff-sidebar";
import { StaffHeader } from "./staff-header";
import { getPageTitle } from "@/lib/pageTitle";
import PageContainer from "@/components/shared/PageContainer";

export function StaffDashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  return <div className="min-h-screen bg-canvas text-foreground">
    <div className="flex min-h-screen"><StaffSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-w-0 flex-1"><StaffHeader pageTitle={pageTitle} onOpenSidebar={() => setSidebarOpen(true)} />
        <PageContainer>{children}</PageContainer>
      </div>
    </div>
  </div>;
}
