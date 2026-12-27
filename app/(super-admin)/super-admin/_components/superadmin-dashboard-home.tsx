"use client";

import Link from "next/link";
import {
    Users,
    GraduationCap,
    BookOpen,
    ShieldCheck,
    Building2,
    Megaphone,
    ArrowUpRight,
    UserPlus,
    ClipboardList,
    CalendarDays,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import ButtonLink from "@/components/shared/ButtonLink";

const stats = [
    {
        title: "Total Staff",
        value: "156",
        detail: "Across university administration",
        icon: Users,
        color: "#00AEEF",
        tint: "#E5F7FD",
    },
    {
        title: "Total Students",
        value: "6,420",
        detail: "Registered student records",
        icon: GraduationCap,
        color: "#159D78",
        tint: "#E4F7EF",
    },
    {
        title: "Active Courses",
        value: "386",
        detail: "Current academic year",
        icon: BookOpen,
        color: "#7C6CE0",
        tint: "#F0EDFF",
    },
    {
        title: "Authorities",
        value: "24",
        detail: "Configured authority records",
        icon: ShieldCheck,
        color: "#F58220",
        tint: "#FFF0E2",
    },
];

const quickActions = [
    {
        title: "Create Staff",
        description: "Register a new university staff member",
        href: "/super-admin/dashboard/manage-staff/create-staff",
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
        title: "Authority Management",
        description: "Manage administrative responsibilities",
        href: "/super-admin/dashboard/authority",
        icon: ShieldCheck,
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
    return (
        <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
            {/* Welcome section */}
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
                                "Super Admin Access",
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

            {/* Statistics */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-foreground">
                        University Overview
                    </h2>

                    <span className="text-xs text-muted-foreground/70">
                        Illustrative demo data
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Card className="gap-0 py-0"
                                key={item.title}
                            >
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                {item.title}
                                            </p>

                                            <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                                                {item.value}
                                            </p>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {item.detail}
                                            </p>
                                        </div>

                                        <div
                                            className="rounded-xl p-3"
                                            style={{
                                                color: item.color,
                                                backgroundColor: item.tint,
                                            }}
                                        >
                                            <Icon size={22} />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </section>

            {/* Quick actions */}
            <section>
                <h2 className="mb-4 text-lg font-bold text-foreground">
                    Administrative Operations
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {quickActions.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:shadow"
                            >
                                <span
                                    className="rounded-xl p-3"
                                    style={{
                                        backgroundColor: item.tint,
                                        color: item.color,
                                    }}
                                >
                                    <Icon size={21} />
                                </span>

                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-foreground">
                                        {item.title}
                                    </span>

                                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                                        {item.description}
                                    </span>
                                </span>

                                <ArrowUpRight
                                    size={17}
                                    className="text-muted-foreground/70 transition group-hover:text-primary"
                                />
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Overview cards */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base text-foreground">
                            System Administration
                        </CardTitle>

                        <p className="text-xs text-muted-foreground">
                            Important administrative responsibilities
                        </p>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[
                            {
                                title: "Staff Account Management",
                                detail: "Create, update, and manage staff accounts.",
                                icon: Users,
                            },
                            {
                                title: "Authority Assignment",
                                detail: "Assign responsibilities and access permissions.",
                                icon: ShieldCheck,
                            },
                            {
                                title: "University Structure",
                                detail: "Maintain schools and discipline information.",
                                icon: Building2,
                            },
                            {
                                title: "Academic Administration",
                                detail: "Oversee academic terms and course operations.",
                                icon: BookOpen,
                            },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="flex gap-3 rounded-xl border border-border p-4"
                                >
                                    <div className="rounded-lg bg-secondary p-2.5 text-primary">
                                        <Icon size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-foreground">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base text-foreground">
                            System Activities
                        </CardTitle>

                        <p className="text-xs text-muted-foreground">
                            Example activity overview
                        </p>
                    </CardHeader>

                    <CardContent className="space-y-5">
                        {[
                            {
                                title: "Staff management",
                                detail: "Review staff account information",
                                icon: Users,
                            },
                            {
                                title: "Authority configuration",
                                detail: "Review administrative permissions",
                                icon: ShieldCheck,
                            },
                            {
                                title: "University announcements",
                                detail: "Review published notices",
                                icon: Megaphone,
                            },
                            {
                                title: "Audit records",
                                detail: "Review system activity logs",
                                icon: ClipboardList,
                            },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <div key={item.title} className="flex gap-3">
                                    <div className="rounded-lg bg-muted p-2 text-muted-foreground">
                                        <Icon size={17} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-foreground">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        <ButtonLink href="/super-admin/dashboard/audit-logs" variant="outline" className="w-full">View audit logs
                                <ArrowUpRight /></ButtonLink>
                    </CardContent>
                </Card>
            </div>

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