import { FilePenLine } from "lucide-react";

import type { IChangeRequest } from "@/types/profile.types";
import ChangeList from "./change-list";
import RequestStatusBadge from "./request-status-badge";
import ReviewRequestActions from "./review-request-actions";
import SectionCard from "./section-card";

interface Props {
    kind: "student" | "teacher";
    profileId: string;
    name: string;
    request: IChangeRequest;
}

/** Staff, on a student or teacher profile: the request that allows an edit */
export default function OpenRequestCard({ kind, profileId, name, request }: Props) {
    return (
        <SectionCard
            icon={FilePenLine}
            title="Change Request"
            description={request.reason}
            action={<RequestStatusBadge status={request.status} />}
        >
            <div className="space-y-4">
                <ChangeList changes={request.changes} />
                <ReviewRequestActions kind={kind} profileId={profileId} name={name} request={request} />
            </div>
        </SectionCard>
    );
}
