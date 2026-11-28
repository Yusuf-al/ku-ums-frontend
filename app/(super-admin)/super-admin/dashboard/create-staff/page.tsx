"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";


import { loadUserDraft } from "@/lib/storage";
import UserCreateStep from "@/app/(staff-dashboard)/staff/_components/create-student/user-create-step";
import StaffProfileForm from "../../_components/manage_staff/staff-profile-form";

export default function CreateStaffPage() {
    const [userId, setUserId] = useState<string | null>(null);

    const handleUserCreated = () => {
        const userData = loadUserDraft();
        const createdUserId = userData?.id;

        if (!createdUserId) {
            toast.error("User was created, but its ID could not be found.");
            return;
        }

        setUserId(createdUserId);

        toast.success(
            "User account created. Complete the staff profile.",
        );
    };

    return (
        <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Create Staff
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Create a user account and complete the staff profile.
                </p>
            </div>

            {!userId ? (
                <div className="rounded-xl border bg-card p-5 shadow-sm md:p-7">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold">
                            Step 1: Create User Account
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Enter the basic account information first.
                        </p>
                    </div>

                    <UserCreateStep
                        onNext={handleUserCreated}
                        role="STAFF"
                    />
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
                        <CheckCircle2 className="size-5 shrink-0" />

                        <div>
                            <p className="text-sm font-semibold">
                                User account created successfully
                            </p>

                            <p className="text-xs opacity-80">
                                Now complete the staff profile information.
                            </p>
                        </div>
                    </div>

                    <StaffProfileForm userId={userId} />
                </>
            )}
        </main>
    );
}