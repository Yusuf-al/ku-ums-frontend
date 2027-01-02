"use client";

import { useState } from "react";

import ClassScheduleView from "@/app/(staff-dashboard)/staff/_components/schedule/class-schedule-view";
import { ClassChangeDialog } from "@/app/(teacher-dashboard)/teacher/_components/class-change-dialog";
import { useTeacherClassSchedule } from "@/hooks/teacher.hook";
import type { ClassScheduleResponse } from "@/types/schedule.types";

/** Two weeks, so a class can be cancelled or moved in good time */
const DAY_COUNT = 14;

export default function ClassSchedulePage() {
    const { data, isPending, isError, refetch } = useTeacherClassSchedule();
    const schedules = (data as ClassScheduleResponse | undefined)?.data ?? [];

    const [changing, setChanging] = useState<{ id: string; date: string } | null>(null);
    const schedule = schedules.find((item) => item.id === changing?.id);

    return (
        <>
            <ClassScheduleView
                schedules={schedules}
                isPending={isPending}
                isError={isError}
                onRetry={() => refetch()}
                dayCount={DAY_COUNT}
                onChangeClass={(id, date) => setChanging({ id, date })}
            />

            {changing && schedule && (
                <ClassChangeDialog
                    schedule={schedule}
                    date={changing.date}
                    onClose={() => setChanging(null)}
                />
            )}
        </>
    );
}
