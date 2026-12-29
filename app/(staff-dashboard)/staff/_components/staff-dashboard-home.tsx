"use client";

import {
    BookOpen,
    CalendarDays,
    ClipboardCheck,
    FileBarChart2,
    FileCheck2,
    FilePenLine,
    GraduationCap,
    HourglassIcon,
    Megaphone,
    Users,
} from "lucide-react";

import LatestAnnouncementsCard from "@/components/shared/announcements/latest-announcements-card";
import { ChartCard, PIE_COLORS, StatusPie } from "@/components/shared/dashboard/dashboard-charts";
import QuickLinks, { type QuickLink } from "@/components/shared/dashboard/quick-links";
import StatCard from "@/components/shared/dashboard/stat-card";
import WaitingList from "@/components/shared/dashboard/waiting-list";
import LoadingScreen from "@/components/shared/LoadingScreen";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/auth.context";
import { useStaffDashboard } from "@/hooks/dashboard.hook";
import { getApiError } from "@/lib/profile.utils";
import { APP_TIME_ZONE } from "@/lib/student-dashboard.utils";
import type { IStaffDashboard } from "@/types/dashboard.types";

const quickLinks: QuickLink[] = [
    {
        title: "Manage teachers",
        description: "View faculty directory",
        href: "/staff/dashboard/teachers",
        icon: Users,
        color: "#007FAE",
        tint: "#E5F7FD",
    },
    {
        title: "Manage students",
        description: "Review student records",
        href: "/staff/dashboard/students",
        icon: GraduationCap,
        color: "#159D78",
        tint: "#E4F7EF",
    },
    {
        title: "Post announcement",
        description: "Share an important update",
        href: "/staff/dashboard/announcements",
        icon: Megaphone,
        color: "#F58220",
        tint: "#FFF0E2",
    },
    {
        title: "Attendance reports",
        description: "Monitor attendance trends",
        href: "/staff/dashboard/attendance",
        icon: FileBarChart2,
        color: "#7C6CE0",
        tint: "#F0EDFF",
    },
];

const formatToday = (options: Intl.DateTimeFormatOptions) =>
    new Date().toLocaleDateString("en-US", { ...options, timeZone: APP_TIME_ZONE });

export function StaffDashboardHome() {
    const { user } = useAuth();
    const { data, isPending, error } = useStaffDashboard();

    if (isPending) return <LoadingScreen inline message="Loading your dashboard..." />;

    const chips = [
        "Khulna University",
        data?.discipline.name,
        data?.term && `${data.term.name}, ${data.term.academicSession}`,
    ].filter(Boolean);

    return (
        <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
            <section className="relative overflow-hidden rounded-xl bg-hero p-6 text-white shadow-sm sm:p-8">
                <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.09]" />
                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div className="max-w-2xl">
                        <Badge className="border border-white/20 bg-white/15 text-white hover:bg-white/15">
                            <Users size={13} className="mr-1" /> Staff Workspace
                        </Badge>
                        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                            Welcome back, {user?.name ?? "Staff"}!
                        </h1>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">
                            A clear overview of the people, courses and open work of your discipline.
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2 text-xs">
                            {chips.map((label) => (
                                <span
                                    key={label}
                                    className="rounded-lg border border-white/20 bg-white/10 px-3 py-2"
                                >
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:min-w-[190px]">
                        <div className="rounded-xl bg-white/15 p-3">
                            <CalendarDays size={25} />
                        </div>
                        <div>
                            <p className="text-xs text-white/75">Today</p>
                            <p className="mt-1 text-lg font-bold">
                                {formatToday({ month: "long", day: "numeric" })}
                            </p>
                            <p className="text-xs text-white/75">
                                {formatToday({ weekday: "long" })} · {formatToday({ year: "numeric" })}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {data ? <Totals data={data} /> : <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>}

            <QuickLinks links={quickLinks} />

            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    {data && <StudentStatus data={data} />}
                    <LatestAnnouncementsCard href="/staff/dashboard/announcements" />
                </div>
                {data && <NeedsAttention data={data} />}
            </div>

            <footer className="flex flex-col justify-between gap-3 border-t border-border py-5 text-xs text-muted-foreground/70 sm:flex-row sm:items-center">
                <p>© {new Date().getFullYear()} Khulna University · Staff Portal</p>
                <div className="flex flex-wrap gap-4">
                    <span>Academic Services</span>
                    <span>Help &amp; Support</span>
                    <span>Privacy</span>
                </div>
            </footer>
        </main>
    );
}

function Totals({ data: { totals, term } }: { data: IStaffDashboard }) {
    return (
        <section>
            <h2 className="mb-4 text-lg font-bold text-foreground">Discipline Overview</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Teachers"
                    value={totals.teachers}
                    detail="With an active account"
                    icon={Users}
                    color="#00AEEF"
                    tint="#E5F7FD"
                />
                <StatCard
                    title="Students"
                    value={totals.students}
                    detail="With an active account"
                    icon={GraduationCap}
                    color="#159D78"
                    tint="#E4F7EF"
                />
                <StatCard
                    title="Offered Courses"
                    value={totals.offeredCourses}
                    detail={term ? `In ${term.name}` : "No term is running"}
                    icon={BookOpen}
                    color="#7C6CE0"
                    tint="#F0EDFF"
                />
                <StatCard
                    title="Pending Registrations"
                    value={totals.pendingRegistrations}
                    detail="Waiting for a decision"
                    icon={HourglassIcon}
                    color="#F58220"
                    tint="#FFF0E2"
                />
            </div>
        </section>
    );
}

function StudentStatus({ data: { studentStatus, term } }: { data: IStaffDashboard }) {
    const { AT_RISK, WATCH, ON_TRACK, NO_DATA } = studentStatus;

    return (
        <ChartCard
            title="Student Status"
            description="Attendance and assessments of the students registered in the current term"
            isEmpty={AT_RISK + WATCH + ON_TRACK === 0}
            emptyText={
                term
                    ? "No data yet. The chart appears once attendance or assessment marks are entered."
                    : "No data yet. The chart appears once a term is running."
            }
        >
            <StatusPie
                slices={[
                    { key: "ON_TRACK", label: "On track", value: ON_TRACK, color: PIE_COLORS.good },
                    { key: "WATCH", label: "Watch", value: WATCH, color: PIE_COLORS.warning },
                    { key: "AT_RISK", label: "At risk", value: AT_RISK, color: PIE_COLORS.bad },
                    { key: "NO_DATA", label: "No data yet", value: NO_DATA, color: PIE_COLORS.none },
                ]}
            />
        </ChartCard>
    );
}

function NeedsAttention({ data: { attention } }: { data: IStaffDashboard }) {
    return (
        <WaitingList
            title="Needs Attention"
            items={[
                {
                    title: "Attendance below 75%",
                    detail: "Students who are low in at least one course.",
                    count: attention.lowAttendance,
                    href: "/staff/dashboard/attendance?status=LOW_ATTENDANCE",
                    icon: ClipboardCheck,
                },
                {
                    title: "Profile change requests",
                    detail: "Students and teachers who asked for a correction.",
                    count: attention.openChangeRequests,
                    href: "/staff/dashboard/change-requests",
                    icon: FilePenLine,
                },
                {
                    title: "Results ready to approve",
                    detail: "Students whose courses are all finalized.",
                    count: attention.resultsToReview,
                    href: "/staff/dashboard/result-review?status=READY",
                    icon: FileCheck2,
                },
            ]}
        />
    );
}
