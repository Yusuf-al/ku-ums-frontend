"use client";

import { useParams } from "next/navigation";

import ProfilePageState from "@/components/shared/profile/profile-page-state";
import StaffProfileView from "@/components/shared/profile/staff-profile-view";
import { useStaffFullProfile } from "@/hooks/profile.hook";

const BACK_HREF = "/super-admin/dashboard/manage-staff";

export default function StaffProfilePage() {
    const { id } = useParams<{ id: string }>();
    const { data: staff, isPending, error, refetch } = useStaffFullProfile(id);

    if (!staff) {
        return (
            <ProfilePageState
                isPending={isPending}
                error={error}
                onRetry={refetch}
                backHref={BACK_HREF}
                backLabel="Back to staff"
            />
        );
    }

    return <StaffProfileView staff={staff} asAdmin backHref={BACK_HREF} />;
}
