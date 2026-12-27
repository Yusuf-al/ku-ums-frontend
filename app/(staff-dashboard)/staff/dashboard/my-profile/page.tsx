"use client";

import ProfilePageState from "@/components/shared/profile/profile-page-state";
import StaffProfileView from "@/components/shared/profile/staff-profile-view";
import { useMyProfile } from "@/hooks/profile.hook";
import type { IStaffFullProfile } from "@/types/profile.types";

export default function StaffMyProfilePage() {
    const { data: staff, isPending, error, refetch } = useMyProfile<IStaffFullProfile>();

    if (!staff) return <ProfilePageState isPending={isPending} error={error} onRetry={refetch} />;

    return <StaffProfileView staff={staff} />;
}
