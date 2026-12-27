"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { Button } from "@/components/ui/button";
import { useCancelChangeRequest, useMyChangeRequests } from "@/hooks/profile.hook";
import { formatDate } from "@/lib/formateDate";
import { getApiError } from "@/lib/profile.utils";
import ChangeList from "./change-list";
import RequestStatusBadge from "./request-status-badge";
import SectionCard from "./section-card";

/** Student / teacher: own requests, newest first. Hidden until there is one. */
export default function MyChangeRequests() {
    const { data: requests = [], isError } = useMyChangeRequests();
    const { mutateAsync: cancelRequest, isPending } = useCancelChangeRequest();
    const [cancelId, setCancelId] = useState<string | null>(null);

    if (isError) {
        return (
            <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
                Your change requests could not be loaded.
            </p>
        );
    }
    if (!requests.length) return null;

    const handleCancel = async () => {
        try {
            await cancelRequest(cancelId as string);
            toast.success("Request cancelled.");
        } catch (error) {
            toast.error(getApiError(error));
        }
        setCancelId(null);
    };

    return (
        <SectionCard
            icon={History}
            title="Change Requests"
            description="Your requests to the discipline staff"
        >
            <ul className="space-y-5">
                {requests.map((request) => (
                    <li key={request.id} className="space-y-3 border-t border-border pt-5 first:border-0 first:pt-0">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                            <RequestStatusBadge status={request.status} />
                            <span className="text-xs text-muted-foreground">
                                Sent on {formatDate(request.createdAt)}
                            </span>
                            {request.status === "PENDING" && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="ml-auto"
                                    onClick={() => setCancelId(request.id)}
                                >
                                    Cancel request
                                </Button>
                            )}
                        </div>

                        <ChangeList changes={request.appliedChanges ?? request.changes} />

                        <p className="text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">Reason:</span> {request.reason}
                        </p>
                        {request.reviewRemarks && (
                            <p className="text-sm text-muted-foreground">
                                <span className="font-medium text-foreground">
                                    {request.reviewedBy ?? "Staff"}:
                                </span>{" "}
                                {request.reviewRemarks}
                            </p>
                        )}
                    </li>
                ))}
            </ul>

            <ConfirmSubmitDialog
                open={!!cancelId}
                onOpenChange={(open) => {
                    if (!open) setCancelId(null);
                }}
                onConfirm={handleCancel}
                isLoading={isPending}
                title="Cancel this request?"
                description="Your profile stays as it is. You can send a new request afterwards."
                confirmText="Cancel request"
            />
        </SectionCard>
    );
}
