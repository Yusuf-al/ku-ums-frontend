"use client";

import { useState } from "react";
import { FileText, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSaveAnnouncement } from "@/hooks/announcement.hook";
import { MAX_DOCUMENTS } from "@/lib/announcement.upload";
import { formatFileSize } from "@/lib/chat.upload";
import { getApiError } from "@/lib/profile.utils";
import type {
    IAnnouncementAttachment,
    IAnnouncementDetails,
    IAnnouncementOptions,
} from "@/types/announcement.types";
import ApprovalRoute from "./approval-route";
import RichTextEditor from "./rich-text-editor";
import TargetFields, { getInitialTarget, toTarget, toTargetValues } from "./target-fields";

const labelClass = "mb-1.5 block text-xs font-semibold text-muted-foreground uppercase";

interface Props {
    options: IAnnouncementOptions;
    /** A rejected announcement that is submitted again */
    rejected?: IAnnouncementDetails;
    onClose: () => void;
}

/** Write a new announcement, or correct a rejected one */
export default function AnnouncementComposer({ options, rejected, onClose }: Props) {
    const [values, setValues] = useState(() =>
        rejected ? toTargetValues(rejected) : getInitialTarget(options),
    );
    const [title, setTitle] = useState(rejected?.title ?? "");
    const [content, setContent] = useState(rejected?.content ?? "");
    const [documents, setDocuments] = useState<IAnnouncementAttachment[]>(rejected?.attachments ?? []);
    const [isUploading, setIsUploading] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);

    const { mutateAsync: save, isPending } = useSaveAnnouncement(rejected?.id);

    const target = toTarget(values);
    const reason = rejected?.approvals?.findLast((step) => step.decision === "REJECTED")?.remarks;
    const canSave =
        !!target && title.trim().length >= 3 && (!!content.trim() || documents.length > 0) && !isUploading;

    const handleClose = () => {
        if (isPending) return;
        if (isDirty) setIsLeaving(true);
        else onClose();
    };

    const handleSave = async () => {
        if (!target || !canSave || isPending) return;
        try {
            const { data } = await save({
                ...target,
                title: title.trim(),
                content,
                attachmentIds: documents.map((document) => document.id),
            });
            toast.success(
                data.status === "PUBLISHED" ? "Announcement published." : "Announcement sent for approval.",
            );
            onClose();
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    return (
        <>
            <Dialog
                isOpen
                isDismissable={false}
                showCloseButton={false}
                onOpenChange={(open) => {
                    if (!open) handleClose();
                }}
                className="max-h-[94dvh] overflow-y-auto bg-canvas p-0 sm:max-w-4xl"
            >
                <div className="flex flex-col">
                    <header className="sticky top-0 z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b bg-canvas px-4 py-3 sm:px-6">
                        <Button
                            className="justify-self-start"
                            isDisabled={!canSave || isPending}
                            onClick={() => void handleSave()}
                        >
                            {isPending && <Loader2 className="animate-spin" />}
                            Save
                        </Button>
                        <DialogTitle className="text-center">
                            {rejected ? "Edit Announcement" : "New Announcement"}
                        </DialogTitle>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Close"
                            className="justify-self-end"
                            isDisabled={isPending}
                            onClick={handleClose}
                        >
                            <X />
                        </Button>
                    </header>

                    <div className="space-y-5 px-4 py-5 sm:px-6">
                        {rejected && (
                            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                <strong>Rejected.</strong> {reason ?? "No reason was given."}
                            </p>
                        )}

                        <TargetFields
                            options={options}
                            values={values}
                            isDisabled={isPending}
                            onChange={(next) => {
                                setValues(next);
                                setIsDirty(true);
                            }}
                        />
                        <ApprovalRoute target={target} />

                        <div>
                            <label htmlFor="announcement-title" className={labelClass}>Block title</label>
                            <Input
                                id="announcement-title"
                                value={title}
                                maxLength={200}
                                placeholder="Title"
                                onChange={(event) => {
                                    setTitle(event.target.value);
                                    setIsDirty(true);
                                }}
                                className="placeholder:italic"
                            />
                        </div>

                        <div>
                            <p className={labelClass}>Text block content</p>
                            <RichTextEditor
                                initialContent={rejected?.content ?? ""}
                                documentsLeft={MAX_DOCUMENTS - documents.length}
                                onUploadingChange={setIsUploading}
                                onChange={(html) => {
                                    setContent(html);
                                    setIsDirty(true);
                                }}
                                onDocument={(document) => {
                                    setDocuments((previous) => [...previous, document]);
                                    setIsDirty(true);
                                }}
                            />

                            {isUploading && (
                                <p role="status" className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                                    <Loader2 className="size-3.5 animate-spin" /> Uploading...
                                </p>
                            )}

                            {documents.length > 0 && (
                                <ul aria-label="Attached files" className="mt-3 grid gap-2 sm:grid-cols-2">
                                    {documents.map((document) => (
                                        <li
                                            key={document.id}
                                            className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm"
                                        >
                                            <FileText className="size-4 shrink-0 text-primary" />
                                            <span className="min-w-0 flex-1 truncate">{document.fileName}</span>
                                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                                                {formatFileSize(document.fileSize)}
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="icon-xs"
                                                aria-label={`Remove ${document.fileName}`}
                                                onClick={() => {
                                                    setDocuments((previous) =>
                                                        previous.filter((item) => item.id !== document.id),
                                                    );
                                                    setIsDirty(true);
                                                }}
                                            >
                                                <X />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <p className="mt-2 text-xs text-muted-foreground">
                                Files: PDF, DOC, DOCX. Images: PNG, JPG, WebP. Up to 4 MB each.
                            </p>
                        </div>
                    </div>
                </div>
            </Dialog>

            <ConfirmSubmitDialog
                open={isLeaving}
                onOpenChange={setIsLeaving}
                onConfirm={onClose}
                title="Close without saving?"
                description="What you have written will be lost."
                confirmText="Close"
            />
        </>
    );
}
