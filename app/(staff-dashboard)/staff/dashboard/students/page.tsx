"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    Activity,
    ChevronRight,
    GraduationCap,
    Plus,
    UserCheck,
    UserRoundX,
    Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StudentTable } from "../../_components/students/student-table";
import { useStudents } from "@/hooks/use-student";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { useQueryFilter } from "@/hooks/queries.hook";
import { Student } from "../../_components/types";
import SummaryCard from "../../_components/students/student-summary-card";
import { DataPagination } from "@/components/shared/customePagination";
import { DataFilters } from "@/components/shared/filter";
import { useAuth } from "@/context/auth.context";


const DEFAULT_LIMIT = 10;

const statusOptions = [
    { value: "ACTIVE", label: "Active" },
    { value: "INACTIVE", label: "Inactive" },
    { value: "ARCHIVED", label: "Archived" },
];

type RawDiscipline = { name: string; code: string | number };

/** "Mass Communication & Journalism Discipline" -> "Mass Communication & Journalism" */
const cleanName = (name: string) => name.replace(/\s+discipline$/i, "").trim();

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
                        <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-slate-100" />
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

const yearOptions = [
    { value: "1st Year", label: "1st Year" },
    { value: "2nd Year", label: "2nd Year" },
    { value: "3rd Year", label: "3rd Year" },
    { value: "4th Year", label: "4th Year" },
];

const termOptions = [
    { value: "1st Term", label: "1st Term" },
    { value: "2nd Term", label: "2nd Term" },
    { value: "Short Term", label: "Short Term" },
];

export default function StudentsPage() {
    const { getQuery } = useQueryFilter();

    const [pageSet, setPage] = useState(1);
    const [limitSet, setLimit] = useState(10);

    // Everything below is driven by the URL: ?searchTerm=&discipline=&status=&page=&limit=
    const searchTerm = getQuery("searchTerm");
    const status = getQuery("status");
    const year = getQuery("year");
    const term = getQuery("term");

    const page = Number(getQuery("page")) || 1;
    const limit = Number(getQuery("limit")) || DEFAULT_LIMIT;

    const { data, isPending, isFetching, isError, error, refetch } =
        useStudents({
            page,
            limit,
            searchTerm: searchTerm || undefined,
            academicYear: year || undefined,
            academicTerm: term || undefined,
            status: status || undefined,
        });



    const { data: disciplineData, isPending: disciplinePending } = useDisciplines();

    // Supports both `data = [...]` and `data = { data: [...] }` response shapes
    const disciplineOptions = useMemo(() => {
        const raw: RawDiscipline[] = Array.isArray(disciplineData)
            ? disciplineData
            : Array.isArray((disciplineData as any)?.data)
                ? (disciplineData as any).data
                : [];

        return raw.map((item) => ({
            value: item.name, // full name -> goes in the URL
            label: cleanName(item.name), // shown in the dropdown
        }));
    }, [disciplineData]);

    // Safely extract the array from the backend response.
    const studentData: Student[] = Array.isArray(data?.data?.data)
        ? data.data.data
        : [];

    // Total across ALL pages. Adjust `meta.total` to match your API response.
    const totalStudents: number =
        data?.data?.meta?.total ?? studentData.length;


    // These two reflect the current page only.
    const activeStudents = studentData.filter(
        (student) => student.status === "ACTIVE",
    ).length;

    const inactiveStudents = studentData.filter(
        (student) =>
            student.status === "INACTIVE" || student.status === "SUSPENDED",
    ).length;

    const disciplinesCount = new Set(
        studentData.map((student) => student.discipline?.code),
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
                            <Link
                                href="/staff"
                                className="transition-colors hover:text-cyan-700"
                            >
                                Staff Portal
                            </Link>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                            <span className="font-semibold text-[#17364D]">
                                Students
                            </span>
                        </nav>

                        <div className="flex items-center gap-4">
                            <span className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00AEEF] to-[#007FAE] text-white shadow-[0_8px_20px_-8px_rgba(0,174,239,0.7)] sm:flex">
                                <GraduationCap className="h-6 w-6" />
                            </span>

                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-2xl font-semibold tracking-tight text-[#17364D] sm:text-[28px]">
                                        Student Directory
                                    </h1>
                                    <Badge
                                        variant="outline"
                                        className="rounded-full border-cyan-200 bg-cyan-50/80 px-2.5 text-[11px] font-medium text-cyan-800"
                                    >
                                        Academic Records
                                    </Badge>
                                </div>

                                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
                                    Manage student profiles, discipline
                                    assignments, admission sessions, and
                                    enrollment status.
                                </p>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/staff/dashboard/create-student"
                        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#00AEEF] px-5 text-sm font-medium text-white shadow-[0_8px_20px_-10px_rgba(0,174,239,0.8)] transition-all duration-200 hover:-translate-y-px hover:bg-[#0098D1] hover:shadow-[0_12px_24px_-10px_rgba(0,174,239,0.9)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00AEEF]/25"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Create New Student</span>
                    </Link>
                </section>

                {/* Summary cards */}
                <section
                    aria-label="Student summary"
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                    <SummaryCard
                        title="Total Students"
                        value={totalStudents}
                        detail="Records matching the current filters"
                        icon={Users}
                        color="#008DBB"
                        tint="#E5F7FD"
                        footer={`${disciplinesCount} ${disciplinesCount === 1 ? "discipline" : "disciplines"} on this page`}
                        loading={isPending}
                    />

                    <SummaryCard
                        title="Active Students"
                        value={activeStudents}
                        detail="Active enrollment on this page"
                        icon={UserCheck}
                        color="#159D78"
                        tint="#E4F7EF"
                        footer={
                            studentData.length
                                ? `${Math.round((activeStudents / studentData.length) * 100)}% of listed students`
                                : "No student records yet"
                        }
                        loading={isPending}
                    />

                    <SummaryCard
                        title="Inactive / Suspended"
                        value={inactiveStudents}
                        detail="On this page, may require review"
                        icon={UserRoundX}
                        color="#D97706"
                        tint="#FFF3E3"
                        footer="Review enrollment status when needed"
                        loading={isPending}
                    />
                </section>

                {/* Search + filters (replaces StudentSearch and StudentFilters) */}
                <DataFilters
                    filters={[
                        {
                            type: "search",
                            key: "searchTerm",
                            label: "Students",
                            placeholder: "Search by name, email, student ID...",
                            className: "w-full sm:w-80",
                        },
                        {
                            type: "select",
                            key: "year",
                            label: "Academic Year",
                            allLabel: "All Years",
                            options: yearOptions,
                            className: "w-full sm:w-[180px]",
                        },
                        {
                            type: "select",
                            key: "term",
                            label: "Academic Term",
                            allLabel: "All Terms",
                            options: termOptions,
                            className: "w-full sm:w-[180px]",
                        },
                        {
                            type: "select",
                            key: "status",
                            label: "Status",
                            allLabel: "All Statuses",
                            options: statusOptions,
                            className: "w-full sm:w-[160px]",
                        },
                    ]}
                />

                {/* Student table + pagination */}
                {isPending ? (
                    <TableSkeleton />
                ) : isError ? (
                    <Card className="rounded-2xl border-slate-200/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                            <div className="rounded-full bg-red-50 p-4 text-red-600 ring-8 ring-red-50/50">
                                <Activity className="h-6 w-6" />
                            </div>

                            <h2 className="mt-5 text-base font-semibold text-[#17364D]">
                                Unable to load students
                            </h2>

                            <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                                {error instanceof Error
                                    ? error.message
                                    : "Something went wrong while fetching student records."}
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
                    <div className="space-y-4">
                        <StudentTable students={studentData} />

                        <DataPagination
                            totalItems={totalStudents}
                            syncUrl={false}
                            page={pageSet}
                            limit={limitSet}
                            onPageChange={setPage}
                            onLimitChange={setLimit}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}