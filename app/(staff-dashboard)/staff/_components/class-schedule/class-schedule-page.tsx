"use client";

import { useMemo, useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useClassSchedule } from "@/hooks/cs.hooks";
import { useOfferedCourses } from "@/hooks/courses.hook";
import { useAuth } from "@/context/auth.context";

import type { OfferedCourseDetails } from "@/types/course.types";
import type { ClassScheduleItem } from "@/types/schedule.types";

import { ClassScheduleStats } from "./class-schedule-stats";
import { ClassScheduleFilters } from "./class-schedule-filters";
import { ClassScheduleTable } from "./class-schedule-table";
import { CreateClassScheduleDialog } from "./create-class-schedule-dialog";

export default function ClassSchedulePage() {
    const { user, isPending: isAuthPending } = useAuth();

    const staffDisciplineId = user?.staffProfile?.disciplineId;

    const {
        data: scheduleResponse,
        isPending,
        isError,
        refetch,
    } = useClassSchedule();

    const {
        data: offeredCourseResponse,
        isPending: courseLoading,
    } = useOfferedCourses();

    const [search, setSearch] = useState("");
    const [selectedDay, setSelectedDay] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");

    // Supports either a direct array or a { data: [] } API response.
    const allSchedules: ClassScheduleItem[] = Array.isArray(scheduleResponse)
        ? scheduleResponse
        : scheduleResponse?.data ?? [];

    const allOfferedCourses: OfferedCourseDetails[] = Array.isArray(
        offeredCourseResponse,
    )
        ? offeredCourseResponse
        : offeredCourseResponse?.data ?? [];

    // Keep only the staff member's own discipline.
    // No discipline on the profile (e.g. an admin) -> show everything.
    const schedules = staffDisciplineId
        ? allSchedules.filter(
            (schedule) =>
                schedule.offeredCourse.disciplineId === staffDisciplineId,
        )
        : allSchedules;

    const offeredCourses = staffDisciplineId
        ? allOfferedCourses.filter(
            (offeredCourse) =>
                (offeredCourse.disciplineId ??
                    offeredCourse.discipline?.id) === staffDisciplineId,
        )
        : allOfferedCourses;

    const filteredSchedules = useMemo(() => {
        const searchValue = search.toLowerCase();

        return schedules.filter((schedule) => {
            const matchesSearch =
                schedule.offeredCourse.course.courseCode
                    .toLowerCase()
                    .includes(searchValue) ||
                schedule.offeredCourse.course.title
                    .toLowerCase()
                    .includes(searchValue) ||
                schedule.classroom.roomNo
                    .toLowerCase()
                    .includes(searchValue) ||
                schedule.classroom.academicBuilding.name
                    .toLowerCase()
                    .includes(searchValue);

            const matchesDay =
                selectedDay === "ALL" || schedule.day === selectedDay;

            const isActive = schedule.isActive !== false;

            const matchesStatus =
                selectedStatus === "ALL" ||
                (selectedStatus === "ACTIVE" && isActive) ||
                (selectedStatus === "INACTIVE" && !isActive);

            return matchesSearch && matchesDay && matchesStatus;
        });
    }, [schedules, search, selectedDay, selectedStatus]);

    const activeCount = schedules.filter(
        (item) => item.isActive !== false,
    ).length;

    const inactiveCount = schedules.length - activeCount;

    const classroomCount = new Set(
        schedules.map((item) => item.classroom.id),
    ).size;

    const tableLoading = isPending || isAuthPending;

    if (isError) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 rounded-xl border bg-white p-8 text-center">
                <CalendarDays className="h-12 w-12 text-red-400" />

                <div>
                    <h2 className="font-semibold text-slate-800">
                        Failed to load class schedules
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Something went wrong while retrieving schedules.
                    </p>
                </div>

                <Button
                    onClick={() => refetch()}
                    className="gap-2 bg-[#00aeef] hover:bg-[#0096ce]"
                >
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-[#00aeef]/10 p-2">
                            <CalendarDays className="h-6 w-6 text-[#00aeef]" />
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Class Schedule Management
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Manage weekly class schedules, course timings and
                        classroom allocations.
                    </p>
                </div>

                <CreateClassScheduleDialog offeredCourses={offeredCourses} />
            </div>

            {/* Statistics */}
            <ClassScheduleStats
                total={schedules.length}
                active={activeCount}
                inactive={inactiveCount}
                classrooms={classroomCount}
            />

            {/* Schedule list */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        All Class Schedules
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        View and filter all scheduled courses.
                    </p>
                </div>

                <ClassScheduleFilters
                    search={search}
                    onSearchChange={setSearch}
                    day={selectedDay}
                    onDayChange={setSelectedDay}
                    status={selectedStatus}
                    onStatusChange={setSelectedStatus}
                />

                {courseLoading && (
                    <p className="text-xs text-muted-foreground">
                        Loading offered courses...
                    </p>
                )}

                <ClassScheduleTable
                    schedules={filteredSchedules}
                    isLoading={tableLoading}
                />

                {!tableLoading &&
                    schedules.length > 0 &&
                    filteredSchedules.length === 0 && (
                        <p className="py-4 text-center text-sm text-muted-foreground">
                            No schedules match your search or filters.
                        </p>
                    )}
            </section>
        </div>
    );
}