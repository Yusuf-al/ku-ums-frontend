"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { StaffSidebar } from "./staff-sidebar";
import { StaffHeader } from "./staff-header";

export function StaffDashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const segment = pathname.split("/").filter(Boolean).at(-1) ?? "staff";
  const pageTitle = segment === "staff" ? "Dashboard" : segment.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ");
  return <div className="min-h-screen bg-[#F6F9FC] text-slate-800">
    <div className="flex min-h-screen"><StaffSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-w-0 flex-1"><StaffHeader pageTitle={pageTitle} onOpenSidebar={() => setSidebarOpen(true)} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  </div>;
}
