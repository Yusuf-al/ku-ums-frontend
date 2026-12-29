"use client";

import {
    BookOpen,
    Building2,
    Bus,
    CalendarDays,
    FileCheck2,
    GraduationCap,
    Megaphone,
    ShieldCheck,
    UserPlus,
    UserRound,
    Users,
} from "lucide-react";

import {
    ChartCard,
    DisciplineBars,
    GpaLine,
    PIE_COLORS,
    StatusPie,
} from "@/components/shared/dashboard/dashboard-charts";
import QuickLinks, { type QuickLink } from "@/components/shared/dashboard/quick-links";
import StatCard from "@/components/shared/dashboard/stat-card";
import WaitingList from "@/components/shared/dashboard/waiting-list";
import LoadingScreen from "@/components/shared/LoadingScreen";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import { Badge } from "@/components/ui/badge";
import { useSuperAdminDashboard } from "@/hooks/dashboard.hook";
import { getApiError } from "@/lib/profile.utils";
import type { DashboardTerm, ISuperAdminDashboard } from "@/types/dashboard.types";

const quickLinks: QuickLink[] = [
    {
        title: "Create Staff",
        description: "Register a new university staff member",
        href: "/super-admin/dashboard/create-staff",
        icon: UserPlus,
        color: "#007FAE",
        tint: "#E5F7FD",
    },
    {
        title: "Manage Staff",
        description: "View and manage staff profiles",
        href: "/super-admin/dashboard/manage-staff",
        icon: Users,
        color: "#159D78",
        tint: "#E4F7EF",
    },
    {
        title: "Result Publication",
        description: "Check and publish the term results",
        href: "/super-admin/dashboard/result-publication",
        icon: FileCheck2,
        color: "#7C6CE0",
        tint: "#F0EDFF",
    },
    {
        title: "University Structure",
        description: "Manage schools and disciplines",
        href: "/super-admin/dashboard/university-structure",
        icon: Building2,
        color: "#F58220",
        tint: "#FFF0E2",
    },
];

export function SuperAdminDashboardHome() {
    const { data, isPending, error } = useSuperAdminDashboard();

    if (isPending) return <LoadingScreen inline message="Loading your dashboard..." />;

    return (
        <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
            <Hero term={data?.term ?? null} />

            {data ? <Totals data={data} /> : <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>}

            <section>
                <h2 className="mb-4 text-lg font-bold text-foreground">Administrative Operations</h2>
                <QuickLinks links={quickLinks} />
            </section>

            {data && <Charts data={data} />}

            <footer className="flex flex-col justify-between gap-3 border-t border-border py-5 text-xs text-muted-foreground/70 sm:flex-row sm:items-center">
                <p>
                    © {new Date().getFullYear()} Khulna University · Super Admin Portal
                </p>

                <div className="flex flex-wrap gap-4">
                    <span>Administration</span>
                    <span>Help &amp; Support</span>
                    <span>Privacy</span>
                </div>
            </footer>
        </main>
    );
}

function Hero({ term }: { term: DashboardTerm }) {
    return (
        <section className="relative overflow-hidden rounded-xl bg-hero p-6 text-white shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.09]" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-2xl">
                    <Badge className="border border-white/20 bg-white/15 text-white hover:bg-white/15">
                        <ShieldCheck size={13} className="mr-1" />
                        Super Admin Workspace
                    </Badge>

                    <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                        University Management Overview
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">
                        Manage university staff, organizational authority,
                        academic operations, and system-wide administrative
                        activities from one central dashboard.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2 text-xs">
                        {[
                            "Khulna University",
                            "Administration Portal",
                            term ? `${term.name}, ${term.academicSession}` : "No term is running",
                        ].map((label) => (
                            <span
                                key={label}
                                className="rounded-lg border border-white/20 bg-white/10 px-3 py-2"
                            >
                                {label}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                    <CalendarDays size={26} />

                    <div>
                        <p className="text-xs text-white/75">System workspace</p>
                        <p className="mt-1 text-lg font-bold">
                            Administration
                        </p>
                        <p className="text-xs text-white/75">
                            University-wide access
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Totals({ data: { totals, term } }: { data: ISuperAdminDashboard }) {
    return (
        <section>
            <h2 className="mb-4 text-lg font-bold text-foreground">University Overview</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Students"
                    value={totals.students}
                    detail="With an active account"
                    icon={GraduationCap}
                    color="#159D78"
                    tint="#E4F7EF"
                />
                <StatCard
                    title="Teachers"
                    value={totals.teachers}
                    detail="With an active account"
                    icon={UserRound}
                    color="#00AEEF"
                    tint="#E5F7FD"
                />
                <StatCard
                    title="Staff"
                    value={totals.staff}
                    detail="With an active account"
                    icon={Users}
                    color="#F58220"
                    tint="#FFF0E2"
                />
                <StatCard
                    title="Offered Courses"
                    value={totals.offeredCourses}
                    detail={term ? `In ${term.name}` : "No term is running"}
                    icon={BookOpen}
                    color="#7C6CE0"
                    tint="#F0EDFF"
                />
            </div>
        </section>
    );
}

function Charts({ data }: { data: ISuperAdminDashboard }) {
    const { registrations, waiting, term } = data;
    const withStudents = data.studentsByDiscipline.filter(({ students }) => students > 0);
    const withoutStudents = data.studentsByDiscipline.length - withStudents.length;

    return (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
            <ChartCard
                title="Students per Discipline"
                description={
                    withoutStudents
                        ? `Active students. ${withoutStudents} more ${withoutStudents === 1 ? "discipline has" : "disciplines have"} no students yet`
                        : "Active students"
                }
                isEmpty={!withStudents.length}
                emptyText="No data yet. There are no active students."
            >
                <DisciplineBars
                    label="Students"
                    bars={withStudents.map(({ students, ...discipline }) => ({ ...discipline, value: students }))}
                />
            </ChartCard>

            <ChartCard
                title="Average Attendance per Discipline"
                description="Classes attended in the current term"
                isEmpty={!data.attendanceByDiscipline.length}
                emptyText="No data yet. The chart appears once attendance is taken in a running term."
            >
                <DisciplineBars
                    label="Attendance %"
                    max={100}
                    unit="%"
                    bars={data.attendanceByDiscipline.map(({ percentage, ...discipline }) => ({
                        ...discipline,
                        value: percentage,
                    }))}
                />
            </ChartCard>

            <ChartCard
                title="Term Registrations"
                description={term ? `${term.name}, ${term.academicSession}` : "Current term"}
                isEmpty={registrations.PENDING + registrations.APPROVED + registrations.REJECTED === 0}
                emptyText="No data yet. The chart appears once students register for a term."
            >
                <StatusPie
                    slices={[
                        {
                            key: "APPROVED",
                            label: "Approved",
                            value: registrations.APPROVED,
                            color: PIE_COLORS.good,
                        },
                        {
                            key: "PENDING",
                            label: "Pending",
                            value: registrations.PENDING,
                            color: PIE_COLORS.warning,
                        },
                        {
                            key: "REJECTED",
                            label: "Rejected",
                            value: registrations.REJECTED,
                            color: PIE_COLORS.bad,
                        },
                    ]}
                />
            </ChartCard>

            <WaitingList
                title="Waiting for Action"
                items={[
                    {
                        title: "Announcements to approve",
                        detail: "They are published after your decision.",
                        count: waiting.announcements,
                        href: "/super-admin/dashboard/announcements?tab=approvals",
                        icon: Megaphone,
                    },
                    {
                        title: "Results not submitted yet",
                        detail: `Disciplines, out of ${waiting.resultSubmissions.total} in the current term.`,
                        count: waiting.resultSubmissions.waiting,
                        href: "/super-admin/dashboard/result-publication",
                        icon: FileCheck2,
                    },
                    {
                        title: "Bus phones to approve",
                        detail: "Bus staff asked to use a new phone.",
                        count: waiting.busPhones,
                        href: "/super-admin/dashboard/buses?deviceStatus=PENDING_APPROVAL",
                        icon: Bus,
                    },
                ]}
            />

            <div className="xl:col-span-2">
                <ChartCard
                    title="Average GPA by Term"
                    description="From published results"
                    isEmpty={!data.gpaByTerm.length}
                    emptyText="No data yet. The chart appears once term results are published."
                >
                    <GpaLine
                        points={data.gpaByTerm.map(({ termId, name, academicSession, averageGpa }) => ({
                            id: termId,
                            // Term names repeat every year
                            label: `${name}, ${academicSession}`,
                            gpa: averageGpa,
                        }))}
                    />
                </ChartCard>
            </div>
        </div>
    );
}
