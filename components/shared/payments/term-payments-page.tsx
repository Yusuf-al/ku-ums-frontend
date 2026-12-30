"use client";

import { Suspense, useState } from "react";
import { AlertCircle } from "lucide-react";

import { DataPagination } from "@/components/shared/customePagination";
import { DataFilters, type FilterConfig } from "@/components/shared/filter";
import { useAuth } from "@/context/auth.context";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { usePaymentConfig, useTermPayments } from "@/hooks/payment.hook";
import { useQueryFilter } from "@/hooks/queries.hook";
import { formatTaka } from "@/lib/payment.utils";
import { getApiError } from "@/lib/profile.utils";
import TermPaymentsTable from "./term-payments-table";

const DEFAULT_LIMIT = 10;

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year"].map((year) => ({
    value: year,
    label: year,
}));

/** "Mass Communication & Journalism Discipline" -> "Mass Communication & Journalism" */
const cleanName = (name: string) => name.replace(/\s+discipline$/i, "").trim();

function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs font-semibold text-muted-foreground">{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{value}</p>
        </div>
    );
}

/** Needs its own component: the discipline list is loaded for the super admin only */
function SuperAdminPayments() {
    const { data } = useDisciplines();
    const disciplines = (Array.isArray(data?.data) ? data.data : []) as {
        id: string;
        name: string;
    }[];

    return (
        <TermPayments
            withDiscipline
            disciplineFilter={{
                type: "select",
                key: "disciplineId",
                label: "Discipline",
                allLabel: "All disciplines",
                options: disciplines.map(({ id, name }) => ({
                    value: id,
                    label: cleanName(name),
                })),
                className: "w-full sm:w-[260px]",
            }}
        />
    );
}

function StaffPayments() {
    const { user } = useAuth();
    const name: string | undefined = user?.staffProfile?.discipline?.name;

    return (
        <TermPayments
            disciplineFilter={
                name
                    ? {
                        type: "locked",
                        key: "discipline",
                        label: "Discipline",
                        value: cleanName(name),
                        className: "w-full sm:w-[260px]",
                    }
                    : undefined
            }
        />
    );
}

function TermPayments({
    disciplineFilter,
    withDiscipline = false,
}: {
    disciplineFilter?: FilterConfig;
    withDiscipline?: boolean;
}) {
    const { getQuery } = useQueryFilter();
    const searchTerm = getQuery("searchTerm");
    const admissionSession = getQuery("admissionSession");
    const academicYear = getQuery("academicYear");
    const disciplineId = withDiscipline ? getQuery("disciplineId") : "";

    // Changing a filter sends the user back to page 1
    const filterKey = [searchTerm, admissionSession, academicYear, disciplineId].join("|");
    const [pagination, setPagination] = useState({ page: 1, limit: DEFAULT_LIMIT, filterKey });
    const page = pagination.filterKey === filterKey ? pagination.page : 1;
    const { limit } = pagination;

    const { data, isPending, isFetching, error, refetch } = useTermPayments({
        page,
        limit,
        searchTerm: searchTerm || undefined,
        admissionSession: admissionSession || undefined,
        academicYear: academicYear || undefined,
        disciplineId: disciplineId || undefined,
    });
    const list = data?.data;

    const filters: FilterConfig[] = [
        {
            type: "search",
            key: "searchTerm",
            label: "Payments",
            placeholder: "Search by student name or ID...",
            className: "w-full sm:w-80",
        },
        ...(disciplineFilter ? [disciplineFilter] : []),
        {
            type: "select",
            key: "admissionSession",
            label: "Admission session",
            allLabel: "All sessions",
            options: (list?.admissionSessions ?? []).map((session) => ({
                value: session,
                label: session,
            })),
            className: "w-full sm:w-[180px]",
        },
        {
            type: "select",
            key: "academicYear",
            label: "Year",
            allLabel: "All years",
            options: YEAR_OPTIONS,
            className: "w-full sm:w-[160px]",
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Term Payments</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {list?.term
                        ? `${list.term.name} (${list.term.academicSession}), the current term only.`
                        : "Registration fees of the current term."}
                </p>
            </div>

            <DataFilters filters={filters} />

            {isPending && (
                <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />
                    ))}
                </div>
            )}

            {error && (
                <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                    <p className="font-medium text-red-700">
                        {getApiError(error, "Failed to load payments.")}
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="text-sm font-semibold text-primary hover:underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {list && !error && !list.term && (
                <p className="rounded-xl border border-dashed border-border bg-muted/50 px-6 py-12 text-center text-sm text-muted-foreground">
                    No term is running, so there are no payments to show.
                </p>
            )}

            {list?.term && !error && (
                <div className={`space-y-4 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Stat label="Collected" value={formatTaka(list.summary.collected)} />
                        <Stat label="Paid" value={list.summary.paid} />
                        <Stat label="Unpaid" value={list.summary.unpaid} />
                    </div>

                    <TermPaymentsTable payments={list.payments} withDiscipline={withDiscipline} />

                    <DataPagination
                        totalItems={data?.meta.total ?? 0}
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
    );
}

export default function TermPaymentsPage({ role }: { role: "STAFF" | "SUPER_ADMIN" }) {
    const { enabled } = usePaymentConfig();

    // The menu has no link while payments are off. This is for an old bookmark
    if (!enabled) {
        return <p className="text-sm text-muted-foreground">This page is not available.</p>;
    }
    // The filters live in the URL
    return <Suspense>{role === "SUPER_ADMIN" ? <SuperAdminPayments /> : <StaffPayments />}</Suspense>;
}
