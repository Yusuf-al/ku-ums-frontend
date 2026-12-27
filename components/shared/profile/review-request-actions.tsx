"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, PenLine, X } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    useApplyChangeRequest,
    useApproveChangeRequest,
    useRejectChangeRequest,
} from "@/hooks/profile.hook";
import { getApiError } from "@/lib/profile.utils";
import type { IChangeRequest, ProfileValues } from "@/types/profile.types";
import ProfileFormDialog from "./profile-form-dialog";

interface Props {
    kind: "student" | "teacher";
    profileId: string;
    name: string;
    request: IChangeRequest;
}

const valuesOf = (request: IChangeRequest, side: "from" | "to"): ProfileValues =>
    Object.fromEntries(request.changes.map((change) => [change.field, change[side] ?? ""]));

/** Staff: approve or reject, then save the approved edit */
export default function ReviewRequestActions({ kind, profileId, name, request }: Props) {
    const [dialog, setDialog] = useState<"reject" | "edit" | null>(null);
    const [remarks, setRemarks] = useState("");

    const { mutateAsync: approve, isPending: isApproving } = useApproveChangeRequest();
    const { mutateAsync: reject, isPending: isRejecting } = useRejectChangeRequest();
    const { mutateAsync: apply, isPending: isApplying } = useApplyChangeRequest(kind, profileId);

    if (request.status !== "PENDING" && request.status !== "APPROVED") return null;

    const handleApprove = async () => {
        try {
            await approve(request.id);
            toast.success("Request approved. Check the values and save them.");
            setDialog("edit");
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    const handleReject = async () => {
        try {
            await reject({ requestId: request.id, remarks: remarks.trim() });
            toast.success("Request rejected.");
            setDialog(null);
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    const handleApply = async (changes: ProfileValues) => {
        try {
            await apply({ requestId: request.id, changes });
            toast.success(`${name}'s profile was updated.`);
            setDialog(null);
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    return (
        <div className="flex flex-wrap gap-3">
            <Button variant="outline" isDisabled={isApproving} onClick={() => setDialog("reject")}>
                <X />
                Reject
            </Button>
            {request.status === "PENDING" ? (
                <Button isDisabled={isApproving} onClick={() => void handleApprove()}>
                    {isApproving ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
                    Approve
                </Button>
            ) : (
                <Button onClick={() => setDialog("edit")}>
                    <PenLine />
                    Edit profile
                </Button>
            )}

            <ConfirmSubmitDialog
                open={dialog === "reject"}
                onOpenChange={(open) => {
                    if (!open) setDialog(null);
                }}
                onConfirm={handleReject}
                isLoading={isRejecting}
                confirmDisabled={remarks.trim().length < 3}
                title={`Reject ${name}'s request?`}
                description="The profile stays as it is. Your explanation is shown to the person who asked."
                confirmText="Reject"
            >
                <label className="block text-sm font-medium">
                    Why is it rejected?
                    <Textarea
                        value={remarks}
                        maxLength={500}
                        onChange={(event) => setRemarks(event.target.value)}
                        className="mt-2 font-normal"
                    />
                </label>
            </ConfirmSubmitDialog>

            {dialog === "edit" && (
                <ProfileFormDialog
                    title={`Update ${name}'s profile`}
                    description="Only the requested fields can be edited, and only once. Correct a value if needed; to skip a field, set it back to its current value."
                    submitText="Save profile"
                    fields={request.changes.map((change) => change.field)}
                    current={valuesOf(request, "from")}
                    initial={valuesOf(request, "to")}
                    showCurrent
                    isPending={isApplying}
                    onSubmit={handleApply}
                    onClose={() => setDialog(null)}
                />
            )}
        </div>
    );
}
