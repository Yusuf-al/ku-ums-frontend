"use client";

import { UserRound } from "lucide-react";

import ProfilePageState from "@/components/shared/profile/profile-page-state";
import SectionCard from "@/components/shared/profile/section-card";
import { InfoGrid } from "@/components/shared/profile/staff-profile-view";
import { useMyProfile } from "@/hooks/profile.hook";
import { formatDate } from "@/lib/formateDate";
import { formatStatus } from "@/lib/formatStatus";
import type { IAdminProfile } from "@/types/profile.types";

export default function SuperAdminMyProfilePage() {
    const { data: admin, isPending, error, refetch } = useMyProfile<IAdminProfile>();

    if (!admin) return <ProfilePageState isPending={isPending} error={error} onRetry={refetch} />;

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">My Profile</h1>
            <SectionCard icon={UserRound} title={admin.name} description={formatStatus(admin.role)}>
                <InfoGrid
                    items={[
                        ["User ID", admin.uid],
                        ["Email", admin.email],
                        ["Phone", admin.phone],
                        ["Account status", formatStatus(admin.status)],
                        ["Email verification", admin.isEmailVerified ? "Verified" : "Not verified"],
                        ["Account created", formatDate(admin.createdAt)],
                    ]}
                />
            </SectionCard>
        </main>
    );
}
