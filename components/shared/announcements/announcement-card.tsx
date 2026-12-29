"use client";

import { Paperclip } from "lucide-react";

import { AUTHORITY_LABELS, getAudience } from "@/lib/announcement.utils";
import { formatDay } from "@/lib/formateDate";
import type { IAnnouncement } from "@/types/announcement.types";
import AnnouncementStatusBadge from "./announcement-status-badge";

interface Props {
    announcement: IAnnouncement;
    showStatus?: boolean;
    onOpen: () => void;
}

export default function AnnouncementCard({ announcement, showStatus = false, onOpen }: Props) {
    const { title, excerpt, author, status, attachmentCount, publishedAt, createdAt } = announcement;

    return (
        <button
            type="button"
            onClick={onOpen}
            className="block w-full cursor-pointer rounded-xl border border-border bg-card p-5 text-left shadow-sm transition outline-none hover:border-primary/50 hover:shadow focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
            <span className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                    {getAudience(announcement)}
                </span>
                {showStatus && <AnnouncementStatusBadge status={status} />}
            </span>
            <span className="mt-3 block font-semibold text-foreground">{title}</span>
            {excerpt && (
                <span className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">{excerpt}</span>
            )}
            <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>
                    {author.name}, {AUTHORITY_LABELS[author.postedAs]}
                </span>
                <span>{formatDay(publishedAt ?? createdAt)}</span>
                {attachmentCount > 0 && (
                    <span className="flex items-center gap-1">
                        <Paperclip className="size-3.5" />
                        {attachmentCount} {attachmentCount === 1 ? "file" : "files"}
                    </span>
                )}
            </span>
        </button>
    );
}
