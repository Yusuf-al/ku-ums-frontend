"use client";

import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useLatestClassSchedule, useUpdateClassSchedule } from "@/hooks/cs.hooks";
import { getScheduleError } from "@/lib/schedule.conflicts";
import type { IUpdateClassSchedulePayload } from "@/types/cs.types";
import type { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types";

import { ScheduleDialogShell, ScheduleError } from "./schedule-dialog-shell";
import {
    getSlotProblem,
    ScheduleSlotFields,
    type IScheduleSlotValue,
} from "./schedule-slot-fields";

interface EditClassScheduleDialogProps {
    schedule: ClassScheduleItem;
    onClose: () => void;
}

export function EditClassScheduleDialog({
    schedule,
    onClose,
}: EditClassScheduleDialogProps) {
    const { mutateAsync: updateSchedule, isPending: isSaving } =
        useUpdateClassSchedule();
    const { data: scheduleResponse } = useLatestClassSchedule();

    const [error, setError] = useState<string | null>(null);
    const [slot, setSlot] = useState<IScheduleSlotValue>({
        days: [schedule.day],
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        buildingId: "",
        classroomId: schedule.classroom.id,
    });

    const allSchedules: ClassScheduleItem[] = scheduleResponse?.data ?? [];
    // An inactive class does not use its room, so nothing can clash with it
    const others =
        schedule.isActive === false
            ? []
            : allSchedules.filter((item) => item.id !== schedule.id);

    const blockedDays: Partial<Record<DayOfWeek, string>> = {};
    for (const item of others) {
        if (
            item.offeredCourse.id === schedule.offeredCourse.id &&
            item.isActive !== false
        ) {
            blockedDays[item.day] =
                `this course already has a class from ${item.startTime} to ${item.endTime}`;
        }
    }

    const problem = getSlotProblem(slot, schedule.offeredCourse, others);

    const handleSubmit = async () => {
        const [day] = slot.days;
        // Send only what changed
        const payload: IUpdateClassSchedulePayload = {
            ...(day !== schedule.day && { day }),
            ...(slot.classroomId !== schedule.classroom.id && {
                classroomId: slot.classroomId,
            }),
            ...(slot.startTime !== schedule.startTime && {
                startTime: slot.startTime,
            }),
            ...(slot.endTime !== schedule.endTime && { endTime: slot.endTime }),
        };

        if (Object.keys(payload).length === 0) {
            toast.info("No changes to save");
            return onClose();
        }

        setError(null);
        try {
            await updateSchedule({ classScheduleId: schedule.id, payload });
            toast.success("Class schedule updated");
            onClose();
        } catch (failure) {
            setError(getScheduleError(failure));
        }
    };

    return (
        <ScheduleDialogShell
            icon={<Pencil className="h-5 w-5" />}
            title="Update class schedule"
            description={`${schedule.offeredCourse.course.courseCode} - ${schedule.offeredCourse.course.title}`}
            isSaving={isSaving}
            onClose={onClose}
            footer={
                <>
                    {error && <ScheduleError>{error}</ScheduleError>}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground" aria-live="polite">
                            {problem ?? "Ready to save"}
                        </p>
                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                isDisabled={isSaving}
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                isDisabled={isSaving || !!problem}
                                onClick={() => void handleSubmit()}
                            >
                                {isSaving && <Loader2 className="animate-spin" />}
                                {isSaving ? "Saving..." : "Save changes"}
                            </Button>
                        </div>
                    </div>
                </>
            }
        >
            <ScheduleSlotFields
                value={slot}
                onChange={(patch) => {
                    setError(null);
                    setSlot((prev) => ({ ...prev, ...patch }));
                }}
                course={schedule.offeredCourse}
                schedules={others}
                blockedDays={blockedDays}
                singleDay
                disabled={isSaving}
            />
        </ScheduleDialogShell>
    );
}
