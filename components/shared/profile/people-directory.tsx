"use client";

import { Suspense, useMemo } from "react";
import { Eye } from "lucide-react";

import ButtonLink from "@/components/shared/ButtonLink";
import { DataPagination } from "@/components/shared/customePagination";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { DataFilters, type FilterConfig } from "@/components/shared/filter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { useQueryFilter } from "@/hooks/queries.hook";
import { useTeachers } from "@/hooks/teacher.hook";
import { useStudents } from "@/hooks/use-student";
import { formatDesignation } from "@/lib/formatDesignation";
import { formatStatus } from "@/lib/formatStatus";
import { getApiError } from "@/lib/profile.utils";

interface Person {
    id: string;
    studentId?: string;
    employeeOId?: string;
    admissionSession?: string | null;
    designation?: string | null;
    status?: string;
    employmentStatus?: string;
    user: { name: string; email: string; phone?: string | null; profileImage?: string | null };
    discipline: { name: string };
}

const PHONE_COLUMN: Column<Person> = {
    key: "phone",
    label: "Phone",
    render: ({ user: { phone } }) =>
        phone ? (
            <a href={`tel:${phone}`} className="whitespace-nowrap text-foreground hover:underline">
                {phone}
            </a>
        ) : (
            <span className="text-muted-foreground">No phone</span>
        ),
};

interface Props {
    kind: "student" | "teacher";
    /** Profiles open at `${basePath}/:id` */
    basePath: string;
    /** Super admin: the server limits everyone else to their own discipline */
    withDisciplineFilter?: boolean;
}

export default function PeopleDirectory(props: Props) {
    // The filters live in the URL
    return (
        <Suspense>
            <Directory {...props} />
        </Suspense>
    );
}

function Directory({ kind, basePath, withDisciplineFilter = false }: Props) {
    const { getQuery } = useQueryFilter();
    const query = {
        page: Number(getQuery("page")) || 1,
        limit: Number(getQuery("limit")) || 10,
        searchTerm: getQuery("searchTerm") || undefined,
        discipline: (withDisciplineFilter && getQuery("discipline")) || undefined,
    };

    const isStudent = kind === "student";
    const students = useStudents(query, isStudent);
    const teachers = useTeachers(query, !isStudent);
    const { data, isPending, isFetching, error } = isStudent ? students : teachers;
    const { data: disciplines, isPending: isLoadingDisciplines } = useDisciplines();

    const people: Person[] = data?.data?.data ?? [];

    const filters: FilterConfig[] = [
        {
            type: "search",
            key: "searchTerm",
            label: "Search",
            placeholder: "Search by name or ID...",
            className: "w-full sm:w-80",
        },
    ];
    if (withDisciplineFilter) {
        filters.push({
            type: "select",
            key: "discipline",
            label: "Discipline",
            allLabel: "All disciplines",
            isLoading: isLoadingDisciplines,
            options: ((disciplines?.data ?? []) as { name: string }[]).map(({ name }) => ({
                value: name,
                label: name,
            })),
            className: "w-full sm:w-[280px]",
        });
    }

    const columns = useMemo<Column<Person>[]>(
        () => [
            {
                key: "name",
                label: isStudent ? "Student" : "Teacher",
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
            ...(isStudent ? [PHONE_COLUMN] : []),
            {
                key: "uid",
                label: isStudent ? "Student ID" : "Employee ID",
                accessor: isStudent ? "studentId" : "employeeOId",
            },
            { key: "discipline", label: "Discipline", accessor: (row) => row.discipline?.name },
            {
                key: "position",
                label: isStudent ? "Session" : "Designation",
                accessor: (row) =>
                    isStudent ? row.admissionSession : formatDesignation(row.designation ?? undefined),
            },
            {
                key: "status",
                label: "Status",
                render: (row) => {
                    const status = row.status ?? row.employmentStatus;
                    return (
                        <Badge variant={status === "ACTIVE" ? "default" : "secondary"}>{formatStatus(status)}</Badge>
                    );
                },
            },
            {
                key: "profile",
                label: "Profile",
                align: "right",
                render: (row) => (
                    <ButtonLink href={`${basePath}/${row.id}`} variant="outline" size="sm">
                        <Eye />
                        View
                    </ButtonLink>
                ),
            },
        ],
        [basePath, isStudent],
    );

    return (
        <main className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    {isStudent ? "Students" : "Teachers"}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {withDisciplineFilter ? "Everyone at the university" : "Everyone in your discipline"}
                </p>
            </div>

            <DataFilters filters={filters} />

            <DataTable
                data={people}
                columns={columns}
                rowKey="id"
                isLoading={isPending}
                minWidth={isStudent ? 1020 : 900}
                caption={isStudent ? "Students" : "Teachers"}
                emptyMessage={error ? getApiError(error) : `No ${kind}s found`}
            />

            <DataPagination
                totalItems={data?.data?.meta?.total ?? 0}
                itemLabel={`${kind}s`}
                isLoading={isFetching}
                syncUrl
            />
        </main>
    );
}
