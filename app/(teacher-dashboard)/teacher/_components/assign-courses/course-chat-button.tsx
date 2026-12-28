"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import ButtonLink from "@/components/shared/ButtonLink";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { useCreateChatGroup } from "@/hooks/chat.hooks";
import { teacherCourseChatHref } from "@/lib/chat.teacher";
import { getApiError } from "@/lib/profile.utils";
import type { AssignedCourseData } from "@/types/assesment.types";

/** Creates the course's chat group, or opens it once it exists */
export default function CourseChatButton({ course }: { course: AssignedCourseData }) {
    const [open, setOpen] = useState(false);
    const { mutateAsync: createChatGroup, isPending } = useCreateChatGroup();

    if (course.chatGroup) {
        return (
            <ButtonLink href={teacherCourseChatHref(course.id)} variant="outline">
                <MessageCircle />
                Open chat
            </ButtonLink>
        );
    }

    const studentCount = course.studentRegistrations?.length ?? 0;

    const handleCreate = async () => {
        try {
            await createChatGroup({ offeredCourseId: course.id });
            toast.success("Course chat group created successfully!");
            setOpen(false);
        } catch (error) {
            toast.error(getApiError(error, "Failed to create course chat group."));
        }
    };

    return (
        <>
            <Button type="button" variant="outline" onClick={() => setOpen(true)}>
                <MessageCircle />
                Create chat group
            </Button>

            <ConfirmSubmitDialog
                open={open}
                onOpenChange={setOpen}
                onConfirm={handleCreate}
                isLoading={isPending}
                title="Create chat group"
                description={`Create a chat group for ${course.course.courseCode} – ${course.course.title}? The assigned teachers become admins and the ${studentCount} registered student(s) become members.`}
                confirmText="Create group"
            >
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                    Students who register later are not added automatically, so it is
                    best to wait until registration is over.
                </p>
            </ConfirmSubmitDialog>
        </>
    );
}
