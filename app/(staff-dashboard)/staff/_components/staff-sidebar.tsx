"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, GraduationCap, Megaphone, BookOpen, ClipboardCheck, Settings,
  CircleHelp, X, Building2, BookPlusIcon, School, ChevronDown, CalendarPlus, LibraryBig,
  type LucideIcon,
  PenBox,
  BookCheck,
  BookPlus,
  HourglassCog,
  CalendarClock,
  FileCheck2,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import LogoutButton from "@/components/shared/logOut";

type NavChild = { label: string; href: string; icon: LucideIcon };
type NavItem = { label: string; icon: LucideIcon; href?: string; children?: NavChild[] };

const navigation: NavItem[] = [
  { label: "Dashboard", href: "/staff/dashboard", icon: LayoutDashboard },
  { label: "Teachers", href: "/staff/dashboard/teachers", icon: Users },
  { label: "Students", href: "/staff/dashboard/students", icon: GraduationCap },
  { label: "Disciplines", href: "/staff/dashboard/discipline", icon: BookPlusIcon },
  {
    label: "Academics",
    icon: School,
    children: [
      { label: "Create New Term", href: "/staff/dashboard/create-term", icon: CalendarPlus },
      { label: "Class Schedule", href: "/staff/dashboard/class-schedule", icon: CalendarClock },
      { label: "Offered Courses", href: "/staff/dashboard/offered-courses", icon: LibraryBig },
      { label: "View Current Term", href: "/staff/dashboard/view-term", icon: PenBox },
      { label: "Registration Requests", href: "/staff/dashboard/registration-requests", icon: HourglassCog },
      { label: "Result Review", href: "/staff/dashboard/result-review", icon: FileCheck2 },
    ],
  },
  { label: "Announcements", href: "/staff/dashboard/announcements", icon: Megaphone },
  {
    label: "Courses & Programs", icon: BookOpen,
    children: [
      { label: "All Courses", href: "/staff/dashboard/courses", icon: BookCheck },
      { label: "Create New Course", href: "/staff/dashboard/courses/create", icon: BookPlus },
      // { label: "View Current Term", href: "/staff/dashboard/view-term", icon: PenBox },
    ],
  },
  { label: "Attendance Reports", href: "/staff/dashboard/attendance", icon: ClipboardCheck },
  { label: "Settings", href: "/staff/settings", icon: Settings },
];

export function StaffSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/staff/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  // Groups the user manually toggled. A group is also open automatically when one of its children is active.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  return <>
    {open && <button aria-label="Close navigation overlay" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <Link href="/staff" onClick={onClose} className="flex items-center gap-3 px-5 py-5">
        <img src="https://upload.wikimedia.org/wikipedia/en/1/13/Khulna_University_Logo.svg" alt="Khulna University logo" className="h-12 w-10 object-contain" />
        <span className="min-w-0"><span className="block text-sm font-bold leading-tight text-[#123B59]">Khulna University</span><span className="mt-1 block text-[10px] text-slate-500">Staff Portal</span></span>
        <button aria-label="Close navigation" onClick={(event) => { event.preventDefault(); event.stopPropagation(); onClose(); }} className="ml-auto rounded-md p-1 lg:hidden"><X size={18} /></button>
      </Link>
      <div className="px-5 pb-3 pt-5"><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-slate-400">Staff workspace</p></div>
      <nav aria-label="Staff navigation" className="flex-1 space-y-1 overflow-y-auto px-3">
        {navigation.map((item) => {
          const { label, icon: Icon } = item;

          // Nested group
          if (item.children) {
            const childActive = item.children.some((c) => isActive(c.href));
            const expanded = toggled[label] ?? childActive;
            return (
              <div key={label}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`submenu-${label}`}
                  onClick={() => setToggled((prev) => ({ ...prev, [label]: !expanded }))}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${childActive ? "font-semibold text-[#007FAE]" : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"}`}
                >
                  <Icon size={19} />
                  <span className="flex-1 text-left">{label}</span>
                  <ChevronDown size={16} className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
                </button>
                <div
                  id={`submenu-${label}`}
                  className={`grid transition-all duration-200 ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-6 mt-1 space-y-1 border-l border-slate-200 pl-3">
                      {item.children.map(({ label: childLabel, href, icon: ChildIcon }) => {
                        const active = isActive(href);
                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={onClose}
                            tabIndex={expanded ? 0 : -1}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] transition ${active ? "bg-[#E8F7FD] font-semibold text-[#007FAE]" : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"}`}
                          >
                            <ChildIcon size={16} />
                            <span className="flex-1">{childLabel}</span>
                            {active && <span className="h-4 w-1 rounded-full bg-[#00AEEF]" />}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          // Regular link
          const href = item.href!;
          const active = isActive(href);
          return <Link key={href} href={href} onClick={onClose} aria-current={active ? "page" : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? "bg-[#E8F7FD] font-semibold text-[#007FAE]" : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"}`}>
            <Icon size={19} /><span className="flex-1">{label}</span>{active && <span className="h-5 w-1 rounded-full bg-[#00AEEF]" />}
          </Link>;
        })}
        <Separator className="my-4" />
        <Link href="/staff/help" onClick={onClose} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"><CircleHelp size={19} />Help &amp; Support</Link>
      </nav>
      <div className="m-3 rounded-2xl bg-[#F2F9FC] p-4"><div className="flex items-center gap-2"><div className="rounded-lg bg-white p-2 text-[#00AEEF]"><Building2 size={20} /></div><div><p className="text-xs font-semibold text-[#123B59]">University services</p><p className="mt-1 text-[10px] text-slate-500">Staff administration</p></div></div><p className="mt-3 text-xs leading-5 text-slate-500">Manage academic information, people, and campus-wide notices in one place.</p></div>
      <Separator />
      <div className="space-y-3 p-4">
        {/* User info */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <div className="relative">
            <Avatar className="size-10">
              <AvatarFallback className="bg-[#DFF4FC] font-semibold text-[#007FAE]">
                SA
              </AvatarFallback>
            </Avatar>
            {/* online indicator */}
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
          </div>
        </div>
        <LogoutButton
          variant="ghost"
          className="h-10 w-full justify-center gap-2 rounded-xl border border-red-100 bg-red-50 text-sm font-medium text-red-600 transition hover:bg-red-100 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-300"
        />
      </div>
    </aside>
  </>;
}