"use client";

import { useState } from "react";
import { Download, FileText, Loader2, PenLine, Trash2 } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
    useAnnouncement,
    useDeleteAnnouncement,
    useDownloadAnnouncementFile,
    useWithdrawAnnouncement,
} from "@/hooks/announcement.hook";
import { AUTHORITY_LABELS, getAudience } from "@/lib/announcement.utils";
import { formatFileSize } from "@/lib/chat.upload";
import { formatDateTime } from "@/lib/formateDate";
import { getApiError } from "@/lib/profile.utils";
import type { IAnnouncementAttachment, IAnnouncementDetails } from "@/types/announcement.types";
import AnnouncementStatusBadge from "./announcement-status-badge";
import ApprovalHistory from "./approval-history";
import DecisionActions from "./decision-actions";

function AttachmentButton({ attachment }: { attachment: IAnnouncementAttachment }) {
    const { mutateAsync: download, isPending } = useDownloadAnnouncementFile();

    const handleDownload = async () => {
        try {
            const url = URL.createObjectURL(await download(attachment.id));
            const link = document.createElement("a");
            link.href = url;
            link.download = attachment.fileName;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch {
            // The error is a blob here, so there is no message to read
            toast.error("The file could not be downloaded. Please try again.");
        }
    };

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={() => void handleDownload()}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg border bg-card px-3 py-2.5 text-left text-sm transition outline-none hover:border-primary/50 hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60"
        >
            <FileText className="size-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate font-medium">{attachment.fileName}</span>
            <span className="text-xs whitespace-nowrap text-muted-foreground">
                {formatFileSize(attachment.fileSize)}
            </span>
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
        </button>
    );
}

interface Props {
    id: string;
    onEdit: (announcement: IAnnouncementDetails) => void;
    onClose: () => void;
}

/** The whole announcement; authors and approvers also get their actions here */
export default function AnnouncementDetailsDialog({ id, onEdit, onClose }: Props) {
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const { data, isPending, error } = useAnnouncement(id);
    const { mutateAsync: deleteAnnouncement, isPending: isDeletePending } = useDeleteAnnouncement();
    const { mutateAsync: withdraw, isPending: isWithdrawPending } = useWithdrawAnnouncement();

    const handleWithdraw = async () => {
        try {
            await withdraw(id);
            toast.success("Announcement withdrawn.");
            onClose();
        } catch (withdrawError) {
            toast.error(getApiError(withdrawError));
        }
    };

    const handleDelete = async () => {
        try {
            await deleteAnnouncement(id);
            toast.success("Announcement deleted.");
            onClose();
        } catch (deleteError) {
            toast.error(getApiError(deleteError));
            setIsDeleting(false);
        }
    };

    const hasActions =
        data && (data.can.decide || data.can.edit || data.can.withdraw || data.can.delete);

    return (
        <>
            <Dialog
                isOpen
                onOpenChange={(open) => {
                    if (!open) onClose();
                }}
                className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl"
            >
                <DialogHeader className="pr-12">
                    <DialogTitle className="leading-snug">
                        {data?.title ?? (error ? "Announcement not available" : "Loading...")}
                    </DialogTitle>
                    {data && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                            <span className="rounded-full bg-secondary px-2.5 py-1 font-semibold text-secondary-foreground">
                                {getAudience(data)}
                            </span>
                            {data.approvals && <AnnouncementStatusBadge status={data.status} />}
                            <span>
                                {data.author.name}, {AUTHORITY_LABELS[data.author.postedAs]}
                            </span>
                            <span>{formatDateTime(data.publishedAt ?? data.createdAt)}</span>
                        </div>
                    )}
                </DialogHeader>

                {isPending && <div className="h-40 animate-pulse rounded-xl bg-muted" />}
                {error && <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>}

                {data && (
                    <div className="space-y-5">
                        {data.content && (
                            // Cleaned by the backend when it was saved (announcement.content.ts)
                            <div className="rich-text" dangerouslySetInnerHTML={{ __html: data.content }} />
                        )}

                        {data.attachments.length > 0 && (
                            <section aria-label="Files" className="grid gap-2 sm:grid-cols-2">
                                {data.attachments.map((attachment) => (
                                    <AttachmentButton key={attachment.id} attachment={attachment} />
                                ))}
                            </section>
                        )}

                        {!!data.approvals?.length && <ApprovalHistory steps={data.approvals} />}

                        {hasActions && (
                            <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
                                {(data.can.delete || data.can.withdraw) && (
                                    <div className="flex flex-wrap gap-3 sm:mr-auto">
                                        {data.can.delete && (
                                            <Button variant="danger" onClick={() => setIsDeleting(true)}>
                                                <Trash2 />
                                                Delete
                                            </Button>
                                        )}
                                        {data.can.withdraw && (
                                            <Button
                                                variant={data.can.delete ? "outline" : "danger"}
                                                onClick={() => setIsWithdrawing(true)}
                                            >
                                                Withdraw
                                            </Button>
                                        )}
                                    </div>
                                )}
                                {data.can.edit && (
                                    <Button onClick={() => onEdit(data)}>
                                        <PenLine />
                                        Edit and resubmit
                                    </Button>
                                )}
                                {data.can.decide && <DecisionActions announcement={data} onDecided={onClose} />}
                            </div>
                        )}
                    </div>
                )}
            </Dialog>

            <ConfirmSubmitDialog
                open={isWithdrawing}
                onOpenChange={setIsWithdrawing}
                onConfirm={handleWithdraw}
                isLoading={isWithdrawPending}
                title="Withdraw this announcement?"
                description="Nobody will see it any more. This can't be undone, but you can post a new one."
                confirmText="Withdraw"
            />
            <ConfirmSubmitDialog
                open={isDeleting}
                onOpenChange={setIsDeleting}
                onConfirm={handleDelete}
                isLoading={isDeletePending}
                title="Delete this announcement?"
                description="It is removed for everyone, together with its files. This can't be undone."
                confirmText="Delete"
                loadingText="Deleting..."
                destructive
            />
        </>
    );
}
