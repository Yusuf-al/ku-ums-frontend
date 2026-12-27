"use client";

import { useMemo, useState } from "react";
import {
    Search,
    Plus,
    Eye,
    Mail,
    Phone,
    Filter,
    Users,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import {
    staffData,
    type Staff,
    type StaffStatus,
} from "./staff-data";
import ButtonLink from "@/components/shared/ButtonLink";
import { formatStatus } from "@/lib/formatStatus";

function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

function StaffStatusBadge({ status }: { status: StaffStatus }) {
    const styles: Record<StaffStatus, string> = {
        ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
        INACTIVE: "bg-muted text-muted-foreground border-border",
        SUSPENDED: "bg-red-50 text-red-700 border-red-200",
    };

    return (
        <Badge
            variant="outline"
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}
        >
            {formatStatus(status)}
        </Badge>
    );
}

export function StaffTable() {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const filteredStaff = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return staffData.filter((staff) => {
            const matchesSearch =
                !keyword ||
                staff.name.toLowerCase().includes(keyword) ||
                staff.email.toLowerCase().includes(keyword) ||
                staff.employeeId.toLowerCase().includes(keyword) ||
                staff.designation.toLowerCase().includes(keyword) ||
                staff.school.toLowerCase().includes(keyword) ||
                staff.discipline.toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" || staff.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [search, statusFilter]);

    const activeCount = staffData.filter(
        (staff) => staff.status === "ACTIVE",
    ).length;

    const inactiveCount = staffData.filter(
        (staff) => staff.status === "INACTIVE",
    ).length;

    const suspendedCount = staffData.filter(
        (staff) => staff.status === "SUSPENDED",
    ).length;

    return (
        <main className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Manage Staff
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage university staff profiles, employment details,
                        and account status.
                    </p>
                </div>

                <ButtonLink href="/super-admin/dashboard/create-staff"><Plus />Create staff
                    </ButtonLink>
            </div>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        label: "Total Staff",
                        value: staffData.length,
                        tint: "bg-secondary",
                        color: "text-primary",
                        icon: Users,
                    },
                    {
                        label: "Active Staff",
                        value: activeCount,
                        tint: "bg-emerald-50",
                        color: "text-emerald-700",
                        icon: Users,
                    },
                    {
                        label: "Inactive Staff",
                        value: inactiveCount,
                        tint: "bg-muted",
                        color: "text-muted-foreground",
                        icon: Users,
                    },
                    {
                        label: "Suspended Staff",
                        value: suspendedCount,
                        tint: "bg-red-50",
                        color: "text-red-700",
                        icon: Users,
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <Card className="gap-0 py-0"
                            key={item.label}
                        >
                            <CardContent className="flex items-center justify-between p-5">
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground">
                                        {item.label}
                                    </p>

                                    <p className="mt-2 text-2xl font-bold text-foreground">
                                        {item.value}
                                    </p>
                                </div>

                                <div className={`rounded-xl p-3 ${item.tint} ${item.color}`}>
                                    <Icon size={21} />
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </section>

            {/* Staff list */}
            <Card>
                <CardHeader className="space-y-4">
                    <div>
                        <CardTitle className="text-base text-foreground">
                            University Staff Directory
                        </CardTitle>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Search and manage registered staff members.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 md:flex-row">
                        <div className="relative flex-1">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/70"
                            />

                            <Input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search by name, employee ID, email..."
                                className="pl-10"
                            />
                        </div>

                        <div className="relative md:w-52">
                            <Filter
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/70"
                            />

                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                className="h-11 w-full appearance-none rounded-xl border border-border bg-card pl-9 pr-4 text-sm text-muted-foreground outline-none focus:border-primary"
                            >
                                <option value="ALL">All statuses</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="SUSPENDED">Suspended</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>

                <CardContent>
                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[950px] text-left">
                            <thead>
                                <tr className="border-y border-border text-xs text-muted-foreground">
                                    <th className="px-4 py-4 font-semibold">Staff Member</th>
                                    <th className="px-4 py-4 font-semibold">Employee ID</th>
                                    <th className="px-4 py-4 font-semibold">Designation</th>
                                    <th className="px-4 py-4 font-semibold">Organization</th>
                                    <th className="px-4 py-4 font-semibold">Authority</th>
                                    <th className="px-4 py-4 font-semibold">Status</th>
                                    <th className="px-4 py-4 text-right font-semibold">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredStaff.map((staff) => (
                                    <tr
                                        key={staff.id}
                                        className="border-b border-border transition hover:bg-muted/50"
                                    >
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-10 w-10">
                                                    <AvatarFallback className="bg-secondary text-xs font-bold text-primary">
                                                        {getInitials(staff.name)}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div>
                                                    <p className="text-sm font-semibold text-foreground">
                                                        {staff.name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {staff.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-sm font-medium text-muted-foreground">
                                            {staff.employeeId}
                                        </td>

                                        <td className="px-4 py-4 text-sm text-muted-foreground">
                                            {staff.designation}
                                        </td>

                                        <td className="px-4 py-4">
                                            <p className="max-w-[190px] text-sm font-medium text-foreground">
                                                {staff.school}
                                            </p>

                                            <p className="mt-1 text-xs text-muted-foreground/70">
                                                {staff.discipline}
                                            </p>
                                        </td>

                                        <td className="px-4 py-4 text-sm text-muted-foreground">
                                            {staff.authority}
                                        </td>

                                        <td className="px-4 py-4">
                                            <StaffStatusBadge status={staff.status} />
                                        </td>

                                        <td className="px-4 py-4 text-right">
                                            <ButtonLink href={`/super-admin/dashboard/staff-profile/${staff.id}`} variant="outline" size="sm"><Eye />View
                                                </ButtonLink>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="space-y-3 md:hidden">
                        {filteredStaff.map((staff) => (
                            <div
                                key={staff.id}
                                className="rounded-xl border border-border p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <Avatar className="h-10 w-10">
                                            <AvatarFallback className="bg-secondary text-xs font-bold text-primary">
                                                {getInitials(staff.name)}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-foreground">
                                                {staff.name}
                                            </p>

                                            <p className="truncate text-xs text-muted-foreground">
                                                {staff.employeeId}
                                            </p>
                                        </div>
                                    </div>

                                    <StaffStatusBadge status={staff.status} />
                                </div>

                                <div className="mt-4 space-y-2 border-t border-border pt-3">
                                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Mail size={14} />
                                        {staff.email}
                                    </p>

                                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Phone size={14} />
                                        {staff.phone}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {staff.designation}
                                    </p>

                                    <p className="text-xs text-muted-foreground/70">
                                        {staff.school}
                                    </p>
                                </div>

                                <ButtonLink href={`/super-admin/dashboard/staff-profile/${staff.id}`} variant="outline" className="mt-4 w-full"><Eye />View profile
                                    </ButtonLink>
                            </div>
                        ))}
                    </div>

                    {filteredStaff.length === 0 && (
                        <div className="py-14 text-center">
                            <Users className="mx-auto h-10 w-10 text-slate-300" />

                            <h3 className="mt-3 text-sm font-semibold text-foreground">
                                No staff members found
                            </h3>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Try changing your search keyword or status filter.
                            </p>
                        </div>
                    )}

                    <div className="mt-5 flex flex-col justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground/70 sm:flex-row">
                        <p>
                            Showing {filteredStaff.length} of {staffData.length} staff members
                        </p>

                        <p>Demo data · Pagination can be added with the API integration</p>
                    </div>
                </CardContent>
            </Card>
        </main>
    );
}