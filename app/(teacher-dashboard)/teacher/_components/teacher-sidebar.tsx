"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, CalendarDays, ClipboardCheck, FileCheck,
  Users, Megaphone, Settings, CircleHelp, GraduationCap, X, MessagesSquare, UserRound, UsersRound, Building2,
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
  { label: "My Profile", href: `${rootRoute}/my-profile`, icon: UserRound },
  { label: "My Courses", href: `${rootRoute}/courses`, icon: BookOpen },
  { label: "Class Schedule", href: `${rootRoute}/schedule`, icon: CalendarDays },
  { label: "Attendance", href: `${rootRoute}/attendance`, icon: ClipboardCheck },
  { label: "Assessments & Grades", href: `${rootRoute}/assessments`, icon: FileCheck },
  { label: "My Students", href: `${rootRoute}/my-students`, icon: Users },
  { label: "Discipline Students", href: `${rootRoute}/students`, icon: GraduationCap },
  { label: "Discipline Teachers", href: `${rootRoute}/teachers`, icon: UsersRound },
  { label: "Chat Groups", href: chatsRoute, icon: MessagesSquare },
  { label: "Schools & Disciplines", href: "/schools", icon: Building2 },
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col border-r border-border bg-card transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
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
              <span className="block text-sm font-bold text-foreground">Khulna University</span>
              <span className="mt-1 block text-[10px] text-muted-foreground">Teacher Portal</span>
            </span>
          </Link>
          <button aria-label="Close navigation" onClick={onClose} className="rounded-lg p-1 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <div className="px-5 pb-3 pt-5">
          <p className="text-[10px] font-semibold text-muted-foreground/70">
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
                  ? "bg-secondary font-semibold text-primary"
                  : "text-muted-foreground hover:bg-muted/50 hover:text-primary"
                  }`}
              >
                <Icon size={19} />
                <span className="flex-1">{label}</span>
                {active && <span className="h-5 w-1 rounded-full bg-brand" />}
              </Link>
            );
          })}
          <Separator className="my-4" />
          <Link
            href="/teacher/help"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-muted/50"
          >
            <CircleHelp size={19} />
            Help &amp; Support
          </Link>
        </nav>

        <div className="m-3 rounded-xl bg-secondary p-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-card p-2 text-primary"><GraduationCap size={20} /></div>
            <div>
              <p className="text-xs font-semibold text-foreground">Faculty assistance</p>
              <p className="mt-1 text-[10px] text-muted-foreground">Academic support center</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Find help with teaching and academic services.
          </p>
        </div>

        <Separator />
        <div className="space-y-3 p-4">
          {/* User info */}
          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
            <div className="relative">
              <Avatar className="size-10">
                <AvatarFallback className="bg-secondary font-semibold text-primary">
                  SA
                </AvatarFallback>
              </Avatar>
              {/* online indicator */}
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
            </div>
          </div>
          <LogoutButton
            variant="danger"
            className="w-full"
          />
        </div>
      </aside>
    </>
  );
}
