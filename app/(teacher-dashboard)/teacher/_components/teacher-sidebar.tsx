"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, CalendarDays, ClipboardCheck, FileCheck,
  Users, Megaphone, Settings, CircleHelp, GraduationCap, X, MessagesSquare,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTeacherChatCourses } from "@/hooks/teacher-chat.hooks";
import { ChatGroupsNav } from "@/app/(student-dashboard)/student/_components/chat_components/chat-groups-nav";
import LogoutButton from "@/components/shared/logOut";

const rootRoute = "/teacher/dashboard";
const chatsRoute = `${rootRoute}/chats`;

const navigation = [
  { label: "Dashboard", href: `${rootRoute}`, icon: LayoutDashboard },
  { label: "My Courses", href: `${rootRoute}/courses`, icon: BookOpen },
  { label: "Class Schedule", href: `${rootRoute}/schedule`, icon: CalendarDays },
  { label: "Attendance", href: `${rootRoute}/attendance`, icon: ClipboardCheck },
  { label: "Assessments & Grades", href: `${rootRoute}/assessments`, icon: FileCheck },
  { label: "My Students", href: `${rootRoute}/my-students`, icon: Users },
  { label: "Chat Groups", href: chatsRoute, icon: MessagesSquare },
  { label: "Announcements", href: `${rootRoute}/announcements`, icon: Megaphone },
  { label: "Settings", href: `${rootRoute}/settings`, icon: Settings },
];

export function TeacherSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  // Only courses that already have a chat group get a link.
  const { items: chatCourses, isLoading: chatsLoading } = useTeacherChatCourses();

  return (
    <>
      {open && (
        <button
          aria-label="Close navigation overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/teacher" className="flex items-center gap-3" onClick={onClose}>
            <img
              src="https://upload.wikimedia.org/wikipedia/en/1/13/Khulna_University_Logo.svg"
              alt="Khulna University"
              className="h-12 w-10 object-contain"
            />
            <span>
              <span className="block text-sm font-bold text-[#123B59]">Khulna University</span>
              <span className="mt-1 block text-[10px] text-slate-500">Teacher Portal</span>
            </span>
          </Link>
          <button aria-label="Close navigation" onClick={onClose} className="rounded-md p-1 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <div className="px-5 pb-3 pt-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Teaching workspace
          </p>
        </div>

        <nav aria-label="Teacher navigation" className="flex-1 space-y-1 overflow-y-auto px-3">
          {navigation.map(({ label, href, icon: Icon }) => {
            if (href === chatsRoute) {
              return (
                <ChatGroupsNav
                  key={href}
                  pathname={pathname}
                  chatsRoute={chatsRoute}
                  items={chatCourses}
                  isLoading={chatsLoading}
                  onNavigate={onClose}
                  emptyText="No chat groups for your courses yet."
                />
              );
            }

            // The dashboard link must match exactly, otherwise it would stay active on every page.
            const active =
              href === rootRoute
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active
                  ? "bg-[#E8F7FD] font-semibold text-[#007FAE]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"
                  }`}
              >
                <Icon size={19} />
                <span className="flex-1">{label}</span>
                {active && <span className="h-5 w-1 rounded-full bg-[#00AEEF]" />}
              </Link>
            );
          })}
          <Separator className="my-4" />
          <Link
            href="/teacher/help"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"
          >
            <CircleHelp size={19} />
            Help &amp; Support
          </Link>
        </nav>

        <div className="m-3 rounded-2xl bg-[#F2F9FC] p-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-white p-2 text-[#00AEEF]"><GraduationCap size={20} /></div>
            <div>
              <p className="text-xs font-semibold text-[#123B59]">Faculty assistance</p>
              <p className="mt-1 text-[10px] text-slate-500">Academic support center</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Find help with teaching and academic services.
          </p>
        </div>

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
    </>
  );
}
