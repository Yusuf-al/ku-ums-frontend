"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    UserPlus,
    ShieldCheck,
    Building2,
    GraduationCap,
    BookOpen,
    Megaphone,
    ClipboardList,
    Settings,
    ChevronDown,
    ChevronRight,
    X,
    LogOut,
    UserCog,
    School,
    CalendarPlus,
    CalendarClock,
    LibraryBig,
    PenBox,
    HourglassCog,
    FileCheck2,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

interface SuperAdminSidebarProps {
    open: boolean;
    onClose: () => void;
}

const navigation = [
    {
        label: "Dashboard",
        href: "/super-admin/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "Manage Staff",
        icon: Users,
        children: [
            {
                label: "All Staff",
                href: "/super-admin/dashboard/manage-staff",
                icon: Users,
            },
            {
                label: "Create Staff",
                href: "/super-admin/dashboard/create-staff",
                icon: UserPlus,
            },
        ],
    },
    {
        label: "Authority Management",
        href: "/super-admin/dashboard/authority",
        icon: ShieldCheck,
    },
    {
        label: "University Structure",
        href: "/super-admin/dashboard/university-structure",
        icon: Building2,
    },
    {
        label: "People Management",
        icon: GraduationCap,
        children: [
            {
                label: "Students",
                href: "/super-admin/dashboard/students",
                icon: GraduationCap,
            },
            {
                label: "Teachers",
                href: "/super-admin/dashboard/teachers",
                icon: UserCog,
            },
        ],
    },
    {
        label: "Academics",
        icon: School,
        children: [
            { label: "Create New Term", href: "/super-admin/dashboard/create-term", icon: CalendarPlus },
            { label: "Class Schedule", href: "/super-admin/dashboard/class-schedule", icon: CalendarClock },
            { label: "Exam Routine", href: "/super-admin/dashboard/exam-routine", icon: CalendarClock },
            { label: "Offered Courses", href: "/super-admin/dashboard/offered-courses", icon: LibraryBig },
            { label: "View Current Term", href: "/super-admin/dashboard/view-term", icon: PenBox },
            { label: "Registration Requests", href: "/super-admin/dashboard/registration-requests", icon: HourglassCog },
            { label: "Result Publication", href: "/super-admin/dashboard/result-publication", icon: FileCheck2 },
        ],
    },
    {
        label: "Announcements",
        href: "/super-admin/dashboard/announcements",
        icon: Megaphone,
    },
    {
        label: "Audit Logs",
        href: "/super-admin/dashboard/audit-logs",
        icon: ClipboardList,
    },
    {
        label: "System Settings",
        href: "/super-admin/dashboard/settings",
        icon: Settings,
    },
];

export function SuperAdminSidebar({
    open,
    onClose,
}: SuperAdminSidebarProps) {
    const pathname = usePathname();

    const [expanded, setExpanded] = useState<string[]>(["Manage Staff"]);

    const toggleGroup = (label: string) => {
        setExpanded((previous) =>
            previous.includes(label)
                ? previous.filter((item) => item !== label)
                : [...previous, label],
        );
    };

    const isActive = (href: string) => {
        if (href === "/super-admin/dashboard") {
            return pathname === href;
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const isGroupActive = (
        children: { href: string }[],
    ) => children.some((item) => isActive(item.href));

    return (
        <>
            {open && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Logo */}
                <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-5">
                    <Link
                        href="/superadmin/dashboard"
                        onClick={onClose}
                        className="flex items-center gap-3"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F7FD] text-[#007FAE]">
                            <Building2 size={23} />
                        </div>

                        <div>
                            <h1 className="text-base font-bold text-[#123B59]">
                                KU UMS
                            </h1>
                            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                                Super Admin Portal
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                        aria-label="Close menu"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Main Menu
                    </p>

                    {navigation.map((item) => {
                        const Icon = item.icon;

                        if (item.children) {
                            const groupActive = isGroupActive(item.children);
                            const isExpanded =
                                expanded.includes(item.label) || groupActive;

                            return (
                                <div key={item.label}>
                                    <button
                                        type="button"
                                        onClick={() => toggleGroup(item.label)}
                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${groupActive
                                            ? "bg-[#E8F7FD] text-[#007FAE]"
                                            : "text-slate-600 hover:bg-slate-50"
                                            }`}
                                    >
                                        <Icon size={19} />

                                        <span className="flex-1 text-left">
                                            {item.label}
                                        </span>

                                        {isExpanded ? (
                                            <ChevronDown size={16} />
                                        ) : (
                                            <ChevronRight size={16} />
                                        )}
                                    </button>

                                    {isExpanded && (
                                        <div className="ml-5 mt-1 space-y-1 border-l border-slate-200 pl-3">
                                            {item.children.map((child) => {
                                                const ChildIcon = child.icon;
                                                const active = isActive(child.href);

                                                return (
                                                    <Link
                                                        key={child.href}
                                                        href={child.href}
                                                        onClick={onClose}
                                                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${active
                                                            ? "bg-[#E8F7FD] text-[#007FAE]"
                                                            : "text-slate-500 hover:bg-slate-50 hover:text-[#007FAE]"
                                                            }`}
                                                    >
                                                        <ChildIcon size={16} />
                                                        {child.label}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        const active = isActive(item.href!);

                        return (
                            <Link
                                key={item.href}
                                href={item.href!}
                                onClick={onClose}
                                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${active
                                    ? "bg-[#E8F7FD] text-[#007FAE]"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"
                                    }`}
                            >
                                <Icon size={19} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Profile */}
                <div className="border-t border-slate-100 p-4">
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-[#DFF4FC] text-sm font-bold text-[#007FAE]">
                                SA
                            </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#123B59]">
                                Super Admin
                            </p>
                            <p className="text-[11px] text-slate-500">
                                System Administrator
                            </p>
                        </div>

                        <LogOut size={17} className="text-slate-400" />
                    </div>

                    <Separator className="my-4" />

                    <p className="text-center text-[10px] text-slate-400">
                        © {new Date().getFullYear()} Khulna University
                    </p>
                </div>
            </aside>
        </>
    );
}