"use client";

import { CheckCircle2, Loader2, Route } from "lucide-react";

import ReviewNotice from "@/components/shared/result-review/review-notice";
import { useApprovalRoute } from "@/hooks/announcement.hook";
import { AUTHORITY_LABELS, getPost } from "@/lib/announcement.utils";
import { getApiError } from "@/lib/profile.utils";
import type { IAnnouncementTarget } from "@/types/announcement.types";

/** Shows before saving who has to approve. The backend decides, not this page. */
export default function ApprovalRoute({ target }: { target: IAnnouncementTarget | null }) {
    const { data, isPending, error } = useApprovalRoute(target);

    if (!target) {
        return (
            <ReviewNotice tone="neutral">Choose who this is for to see who has to approve it.</ReviewNotice>
        );
    }
    if (error) return <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>;
    if (isPending) {
        return (
            <ReviewNotice tone="neutral">
                <span className="flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" /> Checking who has to approve...
                </span>
            </ReviewNotice>
        );
    }

    if (!data.steps.length) {
        return (
            <ReviewNotice tone="success">
                <span className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 size-4 shrink-0" />
                    <span>
                        No approval needed. You post as <strong>{AUTHORITY_LABELS[data.postedAs]}</strong>, so it is
                        published as soon as you save.
                    </span>
                </span>
            </ReviewNotice>
        );
    }

    return (
        <ReviewNotice tone="warning">
            <div className="flex items-start gap-2">
                <Route className="mt-1 size-4 shrink-0" />
                <div>
                    <p>
                        You post as <strong>{AUTHORITY_LABELS[data.postedAs]}</strong>. Nobody sees it until it is
                        approved by:
                    </p>
                    <ol className="mt-1 list-decimal space-y-0.5 pl-5">
                        {data.steps.map((step) => (
                            <li key={step.level}>
                                <strong>{getPost(step)}</strong>
                                {step.approver && ` (${step.approver})`}
                                {step.standIn &&
                                    ` (vacant, so the ${AUTHORITY_LABELS[step.standIn]} decides)`}
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </ReviewNotice>
    );
}
