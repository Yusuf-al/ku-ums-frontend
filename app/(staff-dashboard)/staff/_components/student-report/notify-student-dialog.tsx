"use client";

import { useState } from "react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { Textarea } from "@/components/ui/textarea";
import { useNotifyStudent } from "@/hooks/studentReport.hook";
import { getApiError } from "@/lib/profile.utils";
import { ALERT_TOPICS, getDefaultMessage, getDefaultTopic } from "@/lib/studentReport.utils";
import type { IReportStudent, StudentAlertTopic } from "@/types/studentReport.types";

// Same limits as studentReport.validation.ts in the backend
const MIN_LENGTH = 10;
const MAX_LENGTH = 500;

const TOPICS = Object.keys(ALERT_TOPICS) as StudentAlertTopic[];

interface Props {
    student: IReportStudent;
    onClose: () => void;
}

export default function NotifyStudentDialog({ student, onClose }: Props) {
    const [topic, setTopic] = useState(() => getDefaultTopic(student));
    // null = not edited yet, so it follows the topic
    const [edited, setEdited] = useState<string | null>(null);
    const { mutateAsync: notify, isPending } = useNotifyStudent();

    const message = edited ?? getDefaultMessage(student, topic).slice(0, MAX_LENGTH);

    const handleSend = async () => {
        try {
            await notify({ studentId: student.id, payload: { topic, message: message.trim() } });
            toast.success(`${student.name} was notified.`);
            onClose();
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    return (
        <ConfirmSubmitDialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            onConfirm={handleSend}
            isLoading={isPending}
            confirmDisabled={message.trim().length < MIN_LENGTH}
            title={`Notify ${student.name}`}
            description="The student gets this in their notifications right away."
            confirmText="Send"
        >
            <fieldset>
                <legend className="text-sm font-medium">What should improve?</legend>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                    {TOPICS.map((value) => (
                        <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                            <input
                                type="radio"
                                name="topic"
                                checked={topic === value}
                                onChange={() => setTopic(value)}
                                className="size-4 accent-primary"
                            />
                            {ALERT_TOPICS[value]}
                        </label>
                    ))}
                </div>
            </fieldset>

            <label className="mt-4 block text-sm font-medium">
                Message
                <Textarea
                    value={message}
                    rows={5}
                    maxLength={MAX_LENGTH}
                    onChange={(event) => setEdited(event.target.value)}
                    className="mt-2 font-normal"
                />
            </label>
            <p className="mt-1 text-right text-xs tabular-nums text-muted-foreground">
                {message.length}/{MAX_LENGTH}
            </p>
        </ConfirmSubmitDialog>
    );
}
