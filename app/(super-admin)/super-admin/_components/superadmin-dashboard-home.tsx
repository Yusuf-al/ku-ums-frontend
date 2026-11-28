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
import { Button } from "@/components/ui/button";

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
        href: "/superadmin/dashboard/manage-staff/create-staff",
        icon: UserPlus,
        color: "#007FAE",
        tint: "#E5F7FD",
    },
    {
        title: "Manage Staff",
        description: "View and manage staff profiles",
        href: "/superadmin/dashboard/manage-staff",
        icon: Users,
        color: "#159D78",
        tint: "#E4F7EF",
    },
    {
        title: "Authority Management",
        description: "Manage administrative responsibilities",
        href: "/superadmin/dashboard/authority",
        icon: ShieldCheck,
        color: "#7C6CE0",
        tint: "#F0EDFF",
    },
    {
        title: "University Structure",
        description: "Manage schools and disciplines",
        href: "/superadmin/dashboard/university-structure",
        icon: Building2,
        color: "#F58220",
        tint: "#FFF0E2",
    },
];

export function SuperAdminDashboardHome() {
    return (
        <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
            {/* Welcome section */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#006D9E] via-[#00AEEF] to-[#32B9E9] p-6 text-white shadow-sm sm:p-8">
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

                    <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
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
                    <h2 className="text-lg font-bold text-[#17364D]">
                        University Overview
                    </h2>

                    <span className="text-xs text-slate-400">
                        Illustrative demo data
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Card
                                key={item.title}
                                className="rounded-2xl border-slate-200/80 shadow-sm"
                            >
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-medium text-slate-500">
                                                {item.title}
                                            </p>

                                            <p className="mt-2 text-2xl font-bold tracking-tight text-[#17364D]">
                                                {item.value}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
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
                <h2 className="mb-4 text-lg font-bold text-[#17364D]">
                    Administrative Operations
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {quickActions.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#00AEEF]/50 hover:shadow"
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
                                    <span className="block text-sm font-semibold text-[#17364D]">
                                        {item.title}
                                    </span>

                                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                                        {item.description}
                                    </span>
                                </span>

                                <ArrowUpRight
                                    size={17}
                                    className="text-slate-400 transition group-hover:text-[#007FAE]"
                                />
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Overview cards */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Card className="rounded-2xl border-slate-200/80 shadow-sm xl:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base text-[#17364D]">
                            System Administration
                        </CardTitle>

                        <p className="text-xs text-slate-500">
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
                                    className="flex gap-3 rounded-xl border border-slate-100 p-4"
                                >
                                    <div className="rounded-lg bg-[#E5F7FD] p-2.5 text-[#007FAE]">
                                        <Icon size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-[#17364D]">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-xs leading-5 text-slate-500">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base text-[#17364D]">
                            System Activities
                        </CardTitle>

                        <p className="text-xs text-slate-500">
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
                                    <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                                        <Icon size={17} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-[#17364D]">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {item.detail}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        <Button
                            variant="outline"
                            className="w-full rounded-xl border-slate-200 text-[#007FAE]"
                        >
                            <Link href="/superadmin/dashboard/audit-logs">
                                View audit logs
                                <ArrowUpRight size={15} className="ml-2" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <footer className="flex flex-col justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row sm:items-center">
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