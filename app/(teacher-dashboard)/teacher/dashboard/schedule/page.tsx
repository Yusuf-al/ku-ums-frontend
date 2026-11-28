"use client";

import ClassScheduleView from "@/app/(staff-dashboard)/staff/_components/schedule/class-schedule-view";
import { useTeacherClassSchedule } from "@/hooks/teacher.hook";
import type { ClassScheduleResponse } from "@/types/schedule.types";



export default function ClassSchedulePage() {
    const { data, isPending, isError, refetch } = useTeacherClassSchedule();

    return (
        <ClassScheduleView
            schedules={(data as ClassScheduleResponse | undefined)?.data ?? []}
            isPending={isPending}
            isError={isError}
            onRetry={() => refetch()}
        />
    );
}