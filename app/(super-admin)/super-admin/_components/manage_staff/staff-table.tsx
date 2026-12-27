"use client";

import { Suspense } from "react";
import { Eye, Plus, Users } from "lucide-react";

import ButtonLink from "@/components/shared/ButtonLink";
import { DataPagination } from "@/components/shared/customePagination";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { DataFilters } from "@/components/shared/filter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAllStaff } from "@/hooks/profile.hook";
import { useQueryFilter } from "@/hooks/queries.hook";
import { formatStatus } from "@/lib/formatStatus";
import { getApiError } from "@/lib/profile.utils";
import type { IStaffListItem } from "@/types/profile.types";

const STATUS_STYLES: Record<string, string> = {
    ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-700",
    SUSPENDED: "border-red-200 bg-red-50 text-red-700",
};

const STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "SUSPENDED"].map((value) => ({
    value,
    label: formatStatus(value),
}));

const columns: Column<IStaffListItem>[] = [
    {
        key: "name",
        label: "Staff Member",
        render: ({ user }) => (
            <div className="flex items-center gap-3">
                <Avatar className="size-10">
                    <AvatarImage src={user.profileImage ?? undefined} alt="" />
                    <AvatarFallback className="bg-secondary font-semibold text-primary">
                        {user.name.charAt(0)}
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
            </div>
        ),
    },
    { key: "employeeNumber", label: "Employee ID", accessor: "employeeNumber" },
    { key: "jobTitle", label: "Job Title", accessor: "jobTitle" },
    {
        key: "organization",
        label: "Discipline",
        render: ({ discipline, school }) => (
            <>
                <p className="font-medium text-foreground">{discipline.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{school.name}</p>
            </>
        ),
    },
    {
        key: "status",
        label: "Account",
        render: ({ user }) => (
            <Badge
                variant="outline"
                className={STATUS_STYLES[user.status] ?? "border-border bg-muted text-muted-foreground"}
            >
                {formatStatus(user.status)}
            </Badge>
        ),
    },
    {
        key: "profile",
        label: "Profile",
        align: "right",
        render: ({ id }) => (
            <ButtonLink href={`/super-admin/dashboard/staff-profile/${id}`} variant="outline" size="sm">
                <Eye />
                View
            </ButtonLink>
        ),
    },
];

function StaffDirectory() {
    const { getQuery } = useQueryFilter();
    const { data, isPending, isFetching, error } = useAllStaff({
        page: Number(getQuery("page")) || 1,
        limit: Number(getQuery("limit")) || 10,
        searchTerm: getQuery("searchTerm") || undefined,
        status: getQuery("status") || undefined,
    });

    const counts = data?.countByStatus ?? {};
    const stats = [
        {
            label: "Total Staff",
            value: Object.values(counts).reduce<number>((sum, count) => sum + (count ?? 0), 0),
            color: "bg-secondary text-primary",
        },
        { label: "Active Staff", value: counts.ACTIVE ?? 0, color: "bg-emerald-50 text-emerald-700" },
        { label: "Inactive Staff", value: counts.INACTIVE ?? 0, color: "bg-muted text-muted-foreground" },
        { label: "Suspended Staff", value: counts.SUSPENDED ?? 0, color: "bg-red-50 text-red-700" },
    ];

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Manage Staff</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Staff profiles, discipline assignments and account status.
                    </p>
                </div>
                <ButtonLink href="/super-admin/dashboard/create-staff">
                    <Plus />
                    Create staff
                </ButtonLink>
            </div>

            <section className="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-label="Staff summary">
                {stats.map((stat) => (
                    <Card key={stat.label} className="gap-0 py-0">
                        <CardContent className="flex items-center justify-between p-5">
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                                <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                                    {data ? stat.value : "—"}
                                </p>
                            </div>
                            <div className={`hidden rounded-xl p-3 sm:block ${stat.color}`}>
                                <Users size={21} />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </section>

            <DataFilters
                filters={[
                    {
                        type: "search",
                        key: "searchTerm",
                        label: "Search",
                        placeholder: "Search by name, employee ID, email...",
                        className: "w-full sm:w-80",
                    },
                    {
                        type: "select",
                        key: "status",
                        label: "Account status",
                        allLabel: "All statuses",
                        options: STATUS_OPTIONS,
                        className: "w-full sm:w-[200px]",
                    },
                ]}
            />

            <DataTable
                data={data?.data ?? []}
                columns={columns}
                rowKey="id"
                isLoading={isPending}
                minWidth={950}
                caption="University staff"
                emptyMessage={error ? getApiError(error) : "No staff members found"}
            />

            <DataPagination
                totalItems={data?.meta.total ?? 0}
                itemLabel="staff members"
                isLoading={isFetching}
                syncUrl
            />
        </main>
    );
}

export function StaffTable() {
    // The filters live in the URL
    return (
        <Suspense>
            <StaffDirectory />
        </Suspense>
    );
}
