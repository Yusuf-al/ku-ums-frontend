"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useCreateChangeRequest } from "@/hooks/profile.hook";
import { getApiError, getProfileValues } from "@/lib/profile.utils";
import type { IChangeRequest, ProfileField, ProfileValues } from "@/types/profile.types";
import ProfileFormDialog from "./profile-form-dialog";

interface Props {
    profile: { user: object; openRequest: IChangeRequest | null };
    fields: ProfileField[];
}

/** Student / teacher: ask discipline staff to change the profile */
export default function RequestChangeButton({ profile, fields }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const { mutateAsync: createRequest, isPending } = useCreateChangeRequest();

    const handleSubmit = async (changes: ProfileValues, reason: string) => {
        try {
            await createRequest({ changes, reason });
            toast.success("Request sent to your discipline staff.");
            setIsOpen(false);
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    return (
        <>
            <Button isDisabled={!!profile.openRequest} onClick={() => setIsOpen(true)}>
                <PenLine />
                {profile.openRequest ? "Request open" : "Request a change"}
            </Button>

            {isOpen && (
                <ProfileFormDialog
                    title="Request a profile change"
                    description="Correct what is wrong. Your discipline staff check the request and update your profile."
                    submitText="Send request"
                    fields={fields}
                    current={getProfileValues(profile, fields)}
                    withReason
                    isPending={isPending}
                    onSubmit={handleSubmit}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </>
    );
}
