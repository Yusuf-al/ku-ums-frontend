"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Activity,
    ChevronRight,
    Plus,
    School,
    UserCheck,
    UserRoundX,
    Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataFilters } from "@/components/shared/filter";
import { DataPagination } from "@/components/shared/customePagination";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { useQueryFilter } from "@/hooks/queries.hook";

import { useTeachers } from "@/hooks/teacher.hook";

import type {
    AccountStatus,
    Designation,
    ITeacherProfile,
    ITeachersResponse,
} from "@/types/teacher.types";

import SummaryCard from "../../_components/students/student-summary-card";
import TeacherTable from "../../_components/teachers/teacher-table";
import { useSchools } from "@/hooks/school.hooks";

const DEFAULT_LIMIT = 10;

export const DESIGNATION_OPTIONS: { value: string; label: string }[] = [
    { value: "PROFESSOR", label: "Professor" },
    { value: "ASSOCIATE_PROFESSOR", label: "Associate Professor" },
    { value: "ASSISTANT_PROFESSOR", label: "Assistant Professor" },
    { value: "LECTURER", label: "Lecturer" },
    { value: "GUEST_LECTURER", label: "Guest Lecturer" },
];

export const ACCOUNT_STATUS_OPTIONS: { value: string; label: string }[] = [
    { value: "ACTIVE", label: "Active" },
    { value: "ON_LEAVE", label: "On leave" },
    { value: "RESIGNED", label: "Resigned" },
    { value: "TERMINATED", label: "Terminated" },
];

export type RawOption = { id?: string, name: string; code?: string | number };

/** "Mass Communication & Journalism Discipline" -> "Mass Communication & Journalism" */
const cleanName = (name: string) => name.replace(/\s+discipline$/i, "").trim();

/** Handles both a plain array and `{ data: [], meta: { total } }` responses. */
function readTeachers(response: ITeachersResponse | undefined, page: number, limit: number) {
    const payload = response?.data;

    if (Array.isArray(payload)) {
        // Not paginated by the server, so page the list here.
        return {
            teachers: payload.slice((page - 1) * limit, page * limit),
            total: payload.length,
        };
    }

    const teachers = payload?.data ?? [];
    return { teachers, total: payload?.meta?.total ?? teachers.length };
}

function TableSkeleton() {
    return (
        <Card className="overflow-hidden rounded-2xl border-slate-200/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <CardContent className="space-y-0 p-0">
                <div className="h-12 animate-pulse border-b border-slate-100 bg-slate-50" />
                {Array.from({ length: 6 }).map((_, index) => (
                    <div
                        key={index}
                        className="flex items-center gap-4 border-b border-slate-100 px-5 py-4 last:border-0"
                    >
                        <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-slate-100" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                            <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
                        </div>
                        <div className="hidden h-6 w-20 animate-pulse rounded-full bg-slate-100 sm:block" />
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

export default function TeachersPage() {
    const { getQuery } = useQueryFilter();

    // Filters live in the URL: ?searchTerm=&school=&discipline=&designation=&status=
    const searchTerm = getQuery("searchTerm");
    const school = getQuery("school");
    const discipline = getQuery("discipline");
    const designation = getQuery("designation");
    const status = getQuery("status");

    // Pagination lives in state. Changing a filter sends the user back to page 1:
    // the saved page only counts while the filters are unchanged.
    const filterKey = [searchTerm, school, discipline, designation, status].join("|");
    const [pagination, setPagination] = useState({
        page: 1,
        limit: DEFAULT_LIMIT,
        filterKey,
    });

    const page = pagination.filterKey === filterKey ? pagination.page : 1;
    const limit = pagination.limit;

    const { data, isPending, isFetching, isError, error, refetch } = useTeachers({
        page,
        limit,
        searchTerm: searchTerm || undefined,
        school: school || undefined,
        discipline: discipline || undefined,
        designation: (designation || undefined) as Designation | undefined,
        status: (status || undefined) as AccountStatus | undefined,
    });

    const { data: disciplineData, isPending: disciplinePending } = useDisciplines();
    const { data: schoolData, isPending: schoolPending } = useSchools();

    // Supports both `data = [...]` and `data = { data: [...] }` response shapes.
    const readOptions = (source: unknown): RawOption[] =>

        Array.isArray(source)
            ? source
            : Array.isArray((source as { data?: unknown })?.data)
                ? (source as { data: RawOption[] }).data
                : [];


    const disciplineOptions = readOptions(disciplineData).map((item) => ({
        value: item.name, // full name goes in the URL
        label: cleanName(item.name), // shown in the dropdown
    }));

    const schoolOptions = readOptions(schoolData).map((item) => ({
        value: item.name,
        label: item.name,
    }));

    const { teachers, total: totalTeachers } = readTeachers(data, page, limit);

    // These reflect the current page only.
    const activeTeachers = teachers.filter(
        (teacher: ITeacherProfile) => teacher.employmentStatus === "ACTIVE",
    ).length;

    const awayTeachers = teachers.filter(
        (teacher: ITeacherProfile) => teacher.employmentStatus !== "ACTIVE",
    ).length;

    const disciplinesCount = new Set(
        teachers.map((teacher: ITeacherProfile) => teacher.discipline?.code),
    ).size;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#EEF5FA] via-[#F6F9FC] to-[#F6F9FC]">
            <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8">
                {/* Page heading */}
                <section className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <nav
                            aria-label="Breadcrumb"
                            className="mb-4 flex items-center gap-1.5 text-xs text-slate-500"
                        >
                            <Link href="/staff" className="transition-colors hover:text-cyan-700">
                                Staff Portal
                            </Link>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                            <span className="font-semibold text-[#17364D]">Teachers</span>
                        </nav>

                        <div className="flex items-center gap-4">
                            <span className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00AEEF] to-[#007FAE] text-white shadow-[0_8px_20px_-8px_rgba(0,174,239,0.7)] sm:flex">
                                <School className="h-6 w-6" />
                            </span>

                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-2xl font-semibold tracking-tight text-[#17364D] sm:text-[28px]">
                                        Teacher Directory
                                    </h1>
                                    <Badge
                                        variant="outline"
                                        className="rounded-full border-cyan-200 bg-cyan-50/80 px-2.5 text-[11px] font-medium text-cyan-800"
                                    >
                                        Faculty Records
                                    </Badge>
                                </div>

                                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
                                    Manage teacher profiles, discipline assignments, designations,
                                    and employment status.
                                </p>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/staff/dashboard/create-teacher"
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#00AEEF] px-5 text-sm font-medium text-white shadow-[0_8px_20px_-10px_rgba(0,174,239,0.8)] transition-all duration-200 hover:-translate-y-px hover:bg-[#0098D1] hover:shadow-[0_12px_24px_-10px_rgba(0,174,239,0.9)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00AEEF]/25"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Create New Teacher</span>
                    </Link>
                </section>

                {/* Summary cards */}
                <section
                    aria-label="Teacher summary"
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                    <SummaryCard
                        title="Total Teachers"
                        value={totalTeachers}
                        detail="Records matching the current filters"
                        icon={Users}
                        color="#008DBB"
                        tint="#E5F7FD"
                        footer={`${disciplinesCount} ${disciplinesCount === 1 ? "discipline" : "disciplines"} on this page`}
                        loading={isPending}
                    />

                    <SummaryCard
                        title="Active Teachers"
                        value={activeTeachers}
                        detail="Currently employed on this page"
                        icon={UserCheck}
                        color="#159D78"
                        tint="#E4F7EF"
                        footer={
                            teachers.length
                                ? `${Math.round((activeTeachers / teachers.length) * 100)}% of listed teachers`
                                : "No teacher records yet"
                        }
                        loading={isPending}
                    />

                    <SummaryCard
                        title="On Leave / Left"
                        value={awayTeachers}
                        detail="On leave, resigned or terminated on this page"
                        icon={UserRoundX}
                        color="#D97706"
                        tint="#FFF3E3"
                        footer="Review employment status when needed"
                        loading={isPending}
                    />
                </section>

                {/* Search + filters */}
                <DataFilters
                    filters={[
                        {
                            type: "search",
                            key: "searchTerm",
                            label: "Teachers",
                            placeholder: "Search by name, email, employee ID...",
                            className: "w-full sm:w-80",
                        },
                        {
                            type: "select",
                            key: "school",
                            label: "School",
                            allLabel: "All Schools",
                            options: schoolOptions,
                            isLoading: schoolPending,
                            className: "w-full sm:w-[240px]",
                        },
                        {
                            type: "select",
                            key: "discipline",
                            label: "Discipline",
                            allLabel: "All Discipline",
                            options: disciplineOptions,
                            isLoading: disciplinePending,
                            className: "w-full sm:w-[260px]",
                        },
                        {
                            type: "select",
                            key: "designation",
                            label: "Designation",
                            allLabel: "All designations",
                            options: DESIGNATION_OPTIONS,
                            className: "w-full sm:w-[220px]",
                        },
                        {
                            type: "select",
                            key: "status",
                            label: "Status",
                            allLabel: "All statuses",
                            options: ACCOUNT_STATUS_OPTIONS,
                            className: "w-full sm:w-[160px]",
                        },
                    ]}
                />

                {/* Teacher table + pagination */}
                {isPending ? (
                    <TableSkeleton />
                ) : isError ? (
                    <Card className="rounded-2xl border-slate-200/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                            <div className="rounded-full bg-red-50 p-4 text-red-600 ring-8 ring-red-50/50">
                                <Activity className="h-6 w-6" />
                            </div>

                            <h2 className="mt-5 text-base font-semibold text-[#17364D]">
                                Unable to load teachers
                            </h2>

                            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                                {error instanceof Error
                                    ? error.message
                                    : "Something went wrong while fetching teacher records."}
                            </p>

                            <Button
                                onClick={() => refetch()}
                                className="mt-6 rounded-xl bg-[#00AEEF] px-5 hover:bg-[#0098D1]"
                            >
                                Try again
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div
                        className={`space-y-4 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}
                    >
                        <TeacherTable teachers={teachers} />

                        <DataPagination
                            totalItems={totalTeachers}
                            syncUrl={false}
                            page={page}
                            limit={limit}
                            onPageChange={(next: number) =>
                                setPagination({ page: next, limit, filterKey })
                            }
                            onLimitChange={(next: number) =>
                                setPagination({ page: 1, limit: next, filterKey })
                            }
                        />
                    </div>
                )}
            </div>
        </div>
    );
}