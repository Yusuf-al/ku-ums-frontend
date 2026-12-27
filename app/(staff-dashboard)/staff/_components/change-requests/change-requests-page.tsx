"use client";

import { Suspense } from "react";
import { Eye } from "lucide-react";

import ButtonLink from "@/components/shared/ButtonLink";
import { DataPagination } from "@/components/shared/customePagination";
import ChangeList from "@/components/shared/profile/change-list";
import RequestStatusBadge from "@/components/shared/profile/request-status-badge";
import ReviewRequestActions from "@/components/shared/profile/review-request-actions";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import { Card, CardContent } from "@/components/ui/card";
import { useDisciplineChangeRequests } from "@/hooks/profile.hook";
import { useQueryFilter } from "@/hooks/queries.hook";
import { formatDate } from "@/lib/formateDate";
import { formatStatus } from "@/lib/formatStatus";
import { getApiError } from "@/lib/profile.utils";
import type { IDisciplineChangeRequest } from "@/types/profile.types";

const STATUS_OPTIONS = [
    { value: "OPEN", label: "Open requests" },
    { value: "COMPLETED", label: "Completed" },
    { value: "REJECTED", label: "Rejected" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "ALL", label: "All requests" },
];

function RequestCard({ request }: { request: IDisciplineChangeRequest }) {
    const { requester } = request;
    const kind = requester.role === "TEACHER" ? "teacher" : "student";

    return (
        <Card className="gap-0 py-0">
            <CardContent className="space-y-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="font-semibold text-foreground">{requester.name}</h2>
                            <RequestStatusBadge status={request.status} />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {formatStatus(requester.role)} {requester.uid} · Sent on {formatDate(request.createdAt)}
                        </p>
                    </div>
                    {requester.profileId && (
                        <ButtonLink
                            href={`/staff/dashboard/${kind}s/${requester.profileId}`}
                            variant="outline"
                            size="sm"
                        >
                            <Eye />
                            View profile
                        </ButtonLink>
                    )}
                </div>

                <p className="text-sm text-foreground">{request.reason}</p>
                <ChangeList changes={request.appliedChanges ?? request.changes} />

                {request.reviewedBy && (
                    <p className="text-xs leading-5 text-muted-foreground">
                        {request.status === "REJECTED" ? "Rejected" : "Approved"} by {request.reviewedBy} on{" "}
                        {formatDate(request.reviewedAt)}
                        {request.completedBy &&
                            `, saved by ${request.completedBy} on ${formatDate(request.completedAt)}`}
                        {request.reviewRemarks && `: ${request.reviewRemarks}`}
                    </p>
                )}

                {requester.profileId && (
                    <ReviewRequestActions
                        kind={kind}
                        profileId={requester.profileId}
                        name={requester.name}
                        request={request}
                    />
                )}
            </CardContent>
        </Card>
    );
}

function ChangeRequests() {
    const { getQuery, updateQueries } = useQueryFilter();
    const status = getQuery("status") || "OPEN";

    const { data, isPending, isFetching, error } = useDisciplineChangeRequests({
        status,
        page: Number(getQuery("page")) || 1,
        limit: Number(getQuery("limit")) || 10,
    });

    return (
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Profile Change Requests</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Approve a request first, then save the change to the profile.
                    </p>
                </div>
                <select
                    aria-label="Request status"
                    value={status}
                    onChange={(event) => updateQueries({ status: event.target.value, page: null })}
                    className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand/40 sm:w-56"
                >
                    {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            {isPending && <ReviewNotice tone="neutral">Loading requests...</ReviewNotice>}
            {error && <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>}
            {data && !data.data.length && (
                <ReviewNotice tone="neutral">
                    {status === "OPEN" ? "There is nothing to review." : "No requests found."}
                </ReviewNotice>
            )}

            {data?.data.map((request) => <RequestCard key={request.id} request={request} />)}

            {!!data?.meta.total && (
                <DataPagination
                    totalItems={data.meta.total}
                    itemLabel="requests"
                    isLoading={isFetching}
                    syncUrl
                />
            )}
        </main>
    );
}

export default function ChangeRequestsPage() {
    // The filter and the page live in the URL
    return (
        <Suspense>
            <ChangeRequests />
        </Suspense>
    );
}
