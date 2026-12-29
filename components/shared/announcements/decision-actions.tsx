"use client";

import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useApproveAnnouncement, useRejectAnnouncement } from "@/hooks/announcement.hook";
import { getAudience } from "@/lib/announcement.utils";
import { getApiError } from "@/lib/profile.utils";
import type { IAnnouncementDetails } from "@/types/announcement.types";

interface Props {
    announcement: IAnnouncementDetails;
    onDecided: () => void;
}

/** Approve or reject. Only below the full text, so nobody approves it unread. */
export default function DecisionActions({ announcement, onDecided }: Props) {
    const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
    const [remarks, setRemarks] = useState("");
    const { mutateAsync: approve, isPending: isApproving } = useApproveAnnouncement();
    const { mutateAsync: reject, isPending: isRejecting } = useRejectAnnouncement();

    const { id, revision, approvals } = announcement;
    const isReject = dialog === "reject";
    const isLastStep = !approvals?.some((step) => step.decision === "WAITING");

    const handleDecide = async () => {
        const payload = { id, revision, remarks: remarks.trim() || undefined };
        try {
            const { data } = await (isReject ? reject(payload) : approve(payload));
            toast.success(
                data.status === "PUBLISHED"
                    ? "Approved and published."
                    : data.status === "REJECTED"
                        ? "Announcement rejected."
                        : "Approved and sent to the next approver.",
            );
            onDecided();
        } catch (error) {
            setDialog(null);
            toast.error(getApiError(error));
        }
    };

    return (
        <>
            <Button variant="outline" onClick={() => setDialog("reject")}>
                <X />
                Reject
            </Button>
            <Button onClick={() => setDialog("approve")}>
                <CheckCircle2 />
                Approve
            </Button>

            <ConfirmSubmitDialog
                open={dialog !== null}
                onOpenChange={(open) => {
                    if (!open) setDialog(null);
                }}
                onConfirm={handleDecide}
                isLoading={isApproving || isRejecting}
                title={isReject ? "Reject this announcement?" : "Approve this announcement?"}
                description={
                    isReject
                        ? "Nobody else will see it. The author can correct it and submit it again."
                        : isLastStep
                            ? `It is published at once. Audience: ${getAudience(announcement)}.`
                            : "It goes to the next approver and is not published yet."
                }
                confirmText={isReject ? "Reject" : "Approve"}
            >
                <label className="block text-sm font-medium">
                    {isReject ? "Reason" : "Note"}{" "}
                    <span className="font-normal text-muted-foreground">(optional, shown to the author)</span>
                    <Textarea
                        value={remarks}
                        maxLength={500}
                        onChange={(event) => setRemarks(event.target.value)}
                        className="mt-2 font-normal"
                    />
                </label>
            </ConfirmSubmitDialog>
        </>
    );
}
