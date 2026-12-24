"use client";
import { useUnreadCounts } from "@/hooks/chat-unread.hooks";
import { UnreadBadge } from "./chat_components/unread-badge";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, CalendarDays, ClipboardCheck, GraduationCap,
  FileText, Megaphone, Settings, CircleHelp, X, ChevronDown, MessagesSquare,
  ClipboardPenLineIcon, CalendarClock,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useStudentRegisterCourses } from "@/hooks/use-student";
import { IRegisteredCourse } from "@/types/course.types";
import LogoutButton from "@/components/shared/logOut";

const rootRoute = "/student/dashboard";
const chatsRoute = `${rootRoute}/chats`;

const navigation = [
  { label: "Dashboard", href: `${rootRoute}`, icon: LayoutDashboard },
  { label: "My Courses", href: `${rootRoute}/my-courses`, icon: BookOpen },
  { label: "Class Schedule", href: `${rootRoute}/schedule`, icon: CalendarDays },
  { label: "Exam Routine", href: `${rootRoute}/exam-routine`, icon: CalendarClock },
  { label: "Attendance", href: `${rootRoute}/attendance`, icon: ClipboardCheck },
  { label: "Results & Grades", href: `${rootRoute}/results`, icon: GraduationCap },
  { label: "Term Registration", href: `${rootRoute}/term-registration`, icon: ClipboardPenLineIcon },
  { label: "Assessments", href: `${rootRoute}/assessments`, icon: FileText },
  { label: "Chat Groups", href: chatsRoute, icon: MessagesSquare },
  { label: "Announcements", href: `${rootRoute}/announcements`, icon: Megaphone },
  { label: "Settings", href: `${rootRoute}/settings`, icon: Settings },
];

/** A registered course that may have a chat group (null until one is created). */
type CourseWithChat = IRegisteredCourse & { chatGroup?: { id: string } | null };

/** One chat group per registered course: /student/dashboard/chats/course/:courseId */
const courseChatHref = (course: IRegisteredCourse) => `${chatsRoute}/course/${course.id}`;

interface ChatGroupsNavProps {
  pathname: string;
  courses: CourseWithChat[];
  isLoading: boolean;
  onNavigate: () => void;
}

function ChatGroupsNav({ pathname, courses, isLoading, onNavigate }: ChatGroupsNavProps) {
  const sectionActive = pathname === chatsRoute || pathname.startsWith(`${chatsRoute}/`);
  // Starts open when the user lands on a chat page; afterwards the user controls it.
  const [open, setOpen] = useState(sectionActive);
  const unread = useUnreadCounts();

  // Only courses whose chat group exists get a link.
  const chatCourses = courses.filter((course) => course.chatGroup);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${sectionActive ? "bg-[#E8F7FD] font-semibold text-[#007FAE]" : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"}`}
      >
        <MessagesSquare size={19} />
        <span className="flex-1 text-left">Chat Groups</span>
        {!open && <UnreadBadge count={unread.total} />}
        <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="ml-5 mt-1 space-y-0.5 border-l border-slate-200 pl-3">
          {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-8 animate-pulse rounded-lg bg-slate-100" />)}

          {!isLoading && chatCourses.length === 0 && (
            <p className="px-2 py-2 text-xs text-slate-400">No chat groups yet.</p>
          )}

          {chatCourses.map((item) => {
            const href = courseChatHref(item);
            const active = pathname === href;

            return (
              <Link
                key={item.id}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                title={item.course.title}
                className={`flex items-center gap-2 rounded-lg px-2 py-2 text-xs transition ${active ? "bg-[#E8F7FD] font-semibold text-[#007FAE]" : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.course.courseCode}</span>
                  <span className="block truncate text-[11px] font-normal text-slate-500">{item.course.title}</span>
                </span>
                <UnreadBadge count={unread.byCourse[item.id]} />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StudentSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  const { data, isPending } = useStudentRegisterCourses();
  const registerCourses = Array.isArray(data?.data) ? (data.data as CourseWithChat[]) : [];

  return (
    <>
      {open && <button aria-label="Close navigation overlay" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <Link href="/student" onClick={onClose} className="flex items-center gap-3 px-5 py-5">
          <img src="https://upload.wikimedia.org/wikipedia/en/1/13/Khulna_University_Logo.svg" alt="Khulna University" className="h-12 w-10 object-contain" />
          <span>
            <span className="block text-sm font-bold leading-tight text-[#123B59]">Khulna University</span>
            <span className="mt-1 block text-[10px] text-slate-500">Student Portal</span>
          </span>
          <button aria-label="Close navigation" onClick={(event) => { event.preventDefault(); onClose(); }} className="ml-auto rounded-md p-1 lg:hidden"><X size={18} /></button>
        </Link>
        <div className="px-5 pb-3 pt-5"><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-slate-400">Student workspace</p></div>
        <nav aria-label="Student navigation" className="flex-1 space-y-1 overflow-y-auto px-3">
          {navigation.map(({ label, href, icon: Icon }) => {
            if (href === chatsRoute) {
              return <ChatGroupsNav key={href} pathname={pathname} courses={registerCourses} isLoading={isPending} onNavigate={onClose} />;
            }

            // The dashboard link must match exactly, otherwise it would stay active on every page.
            const active = href === rootRoute ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
            return <Link key={href} href={href} onClick={onClose} aria-current={active ? "page" : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? "bg-[#E8F7FD] font-semibold text-[#007FAE]" : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"}`}>
              <Icon size={19} /><span className="flex-1">{label}</span>{active && <span className="h-5 w-1 rounded-full bg-[#00AEEF]" />}
            </Link>;
          })}
          <Separator className="my-4" />
          <Link href="/student/help" onClick={onClose} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"><CircleHelp size={19} />Help &amp; Support</Link>
        </nav>
        <div className="m-3 rounded-2xl bg-[#F2F9FC] p-4">
          <div className="flex items-center gap-2"><div className="rounded-lg bg-white p-2 text-[#00AEEF]"><GraduationCap size={20} /></div><div><p className="text-xs font-semibold text-[#123B59]">Academic support</p><p className="mt-1 text-[10px] text-slate-500">Student services center</p></div></div>
          <p className="mt-3 text-xs leading-5 text-slate-500">Find help with courses, assessments, and university services.</p>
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