"use client";

import { useState } from "react";
import { AlertCircle, ListChecks } from "lucide-react";

import { Button } from "@/components/ui/button";

import { DataFilters, type FilterConfig } from "@/components/shared/filter";
import { DataPagination } from "@/components/shared/customePagination";
import { useQueryFilter } from "@/hooks/queries.hook";
import { useRegistrationRequest } from "@/hooks/term.hook";

import { RegistrationRequestTable } from "../../_components/registration-request/RegistrationRequestTable";
import { RegistrationDetailsModal } from "../../_components/registration-request/registration-request-details-modal";
import { IRegistrationRequest } from "@/types/term.types";
import { MultipleStatusModal } from "../../_components/registration-request/multipleStatusModal";
import { useAuth } from "@/context/auth.context";

const DEFAULT_LIMIT = 10;

// Adjust these values to match your Prisma enums.
export const REGISTRATION_STATUS_OPTIONS = [
    { value: "PENDING", label: "Pending" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
];

export const TERM_OPTIONS = [
    { value: "FIRST", label: "1st Term" },
    { value: "SECOND", label: "2nd Term" },
    { value: "THIRD", label: "3rd Term" },
];

export const YEAR_OPTIONS = [
    { value: "1st Year", label: "1st Year" },
    { value: "2nd Year", label: "2nd Year" },
    { value: "3rd Year", label: "3rd Year" },
    { value: "4th Year", label: "4th Year" },
];

/** "Mass Communication & Journalism Discipline" -> "Mass Communication & Journalism" */
const cleanName = (name: string) => name.replace(/\s+discipline$/i, "").trim();

function readRequests(response: any) {
    const payload = response?.data;

    if (Array.isArray(payload)) {
        const total = response?.meta?.total ?? payload.length;
        return { requests: payload as IRegistrationRequest[], total };
    }

    const requests: IRegistrationRequest[] = payload?.data ?? [];
    return { requests, total: payload?.meta?.total ?? requests.length };
}

function RegistrationRequestsPage() {
    const { getQuery } = useQueryFilter();
    const { user } = useAuth();

    // Locked to the logged-in staff member's own discipline.
    const disciplineId: string | undefined =
        user?.staffProfile?.disciplineId ?? undefined;
    const disciplineName: string | undefined =
        user?.staffProfile?.discipline?.name ?? undefined;

    // Filters live in the URL: ?searchTerm=&academicYear=&academicTerm=&status=
    const searchTerm = getQuery("searchTerm");
    const academicYear = getQuery("academicYear");
    const academicTerm = getQuery("academicTerm");
    const status = getQuery("status");

    // Changing a filter sends the user back to page 1.
    const filterKey = [searchTerm, academicYear, academicTerm, status].join("|");
    const [pagination, setPagination] = useState({
        page: 1,
        limit: DEFAULT_LIMIT,
        filterKey,
    });

    const page = pagination.filterKey === filterKey ? pagination.page : 1;
    const limit = pagination.limit;

    const { data, isPending, isFetching, isError, refetch } =
        useRegistrationRequest({
            page,
            limit,
            searchTerm: searchTerm || undefined,
            academicYear: academicYear || undefined,
            academicTerm: academicTerm || undefined,
            status: status || undefined,
            disciplineId,
        });

    const { requests, total } = readRequests(data);

    const [selectedRequest, setSelectedRequest] =
        useState<IRegistrationRequest | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [bulkOpen, setBulkOpen] = useState(false);

    const handleViewRequest = (request: IRegistrationRequest) => {
        setSelectedRequest(request);
        setDialogOpen(true);
    };

    const filters: FilterConfig[] = [
        {
            type: "search",
            key: "searchTerm",
            label: "Requests",
            placeholder: "Search by student name or ID...",
            className: "w-full sm:w-80",
        },
        // Locked discipline: only shown when the staff member has one
        ...(disciplineName
            ? ([
                {
                    type: "locked",
                    key: "discipline",
                    label: "Discipline",
                    value: cleanName(disciplineName),
                    className: "w-full sm:w-[260px]",
                },
            ] as FilterConfig[])
            : []),
        {
            type: "select",
            key: "academicYear",
            label: "Year",
            allLabel: "All years",
            options: YEAR_OPTIONS,
            className: "w-full sm:w-[160px]",
        },
        {
            type: "select",
            key: "academicTerm",
            label: "Term",
            allLabel: "All terms",
            options: TERM_OPTIONS,
            className: "w-full sm:w-[180px]",
        },
        {
            type: "select",
            key: "status",
            label: "Status",
            allLabel: "All statuses",
            options: REGISTRATION_STATUS_OPTIONS,
            className: "w-full sm:w-[180px]",
        },
    ];

    return (
        <div className="space-y-6 p-4 md:p-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[#075477]">
                        Registration Requests
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Review student term registration requests and manage their
                        approval status.
                    </p>
                </div>

                <Button
                    onClick={() => setBulkOpen(true)}
                    className="bg-[#00AEEF] hover:bg-[#0098D1]"
                >
                    <ListChecks className="mr-2 h-4 w-4" />
                    Update Status
                </Button>
            </div>

            {/* Search + filters */}
            <DataFilters filters={filters} />

            {/* Loading */}
            {isPending && (
                <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div
                            key={i}
                            className="h-14 animate-pulse rounded-xl bg-slate-100"
                        />
                    ))}
                </div>
            )}

            {/* Error */}
            {isError && !isPending && (
                <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                    <p className="font-medium text-red-700">
                        Failed to load registration requests.
                    </p>
                    <button
                        onClick={() => refetch()}
                        className="text-sm font-semibold text-[#008FC5] hover:underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Table + pagination */}
            {!isPending && !isError && (
                <div
                    className={`space-y-4 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}
                >
                    <RegistrationRequestTable
                        requests={requests}
                        onView={handleViewRequest}
                    />

                    <DataPagination
                        totalItems={total}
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

            {/* Bulk status modal */}
            <MultipleStatusModal open={bulkOpen} onClose={() => setBulkOpen(false)} />

            {/* Details Dialog */}
            <RegistrationDetailsModal
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                request={selectedRequest}
            />
        </div>
    );
}

export default RegistrationRequestsPage;