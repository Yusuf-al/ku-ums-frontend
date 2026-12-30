"use client";

import { useMemo, useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";

import { DataPagination } from "@/components/shared/customePagination";
import { Button } from "@/components/ui/button";

import { useClassSchedule } from "@/hooks/cs.hooks";
import { useOfferedCourses } from "@/hooks/courses.hook";
import { useTerms } from "@/hooks/term.hook";
import { useAuth } from "@/context/auth.context";
import { sortByStartTime } from "@/lib/schedule.utils";

import type { OfferedCourseDetails } from "@/types/course.types";
import type { ClassScheduleItem } from "@/types/schedule.types";
import type { ITerm } from "@/types/term.types";

import ReviewNotice from "@/components/shared/result-review/review-notice";

import { AutoScheduleDialog } from "./auto-schedule-dialog";
import { ClassScheduleStats } from "./class-schedule-stats";
import { ClassScheduleFilters } from "./class-schedule-filters";
import { ClassScheduleTable } from "./class-schedule-table";
import { CreateClassScheduleDialog } from "./create-class-schedule-dialog";

const DEFAULT_LIMIT = 10;

const dayOrder = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];

export default function ClassSchedulePage() {
    const { user, isPending: isAuthPending } = useAuth();

    const staffDisciplineId = user?.staffProfile?.disciplineId;

    const {
        data: scheduleResponse,
        isError,
        refetch,
    } = useClassSchedule();

    const {
        data: offeredCourseResponse,
        isPending: courseLoading,
    } = useOfferedCourses(
        { disciplineId: staffDisciplineId, limit: 100 },
        { enabled: !isAuthPending },
    );

    // The backend only allows changes while registration is open or the term is in progress
    const { data: termsResponse, isPending: termsLoading } = useTerms();
    const currentTerm = ((termsResponse?.data ?? []) as ITerm[]).find(
        (term) => term.isCurrent,
    );
    const isTermRunning =
        currentTerm?.status === "REGISTRATION_OPEN" ||
        currentTerm?.status === "IN_PROGRESS";

    const [search, setSearch] = useState("");
    const [selectedYear, setSelectedYear] = useState("ALL");
    const [selectedTerm, setSelectedTerm] = useState("ALL");
    const [selectedDay, setSelectedDay] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [pageSet, setPage] = useState(1);
    const [limit, setLimit] = useState(DEFAULT_LIMIT);

    // The table: the backend filters by year and term. The numbers above it and the
    // forms still need every class
    const {
        data: listResponse,
        isPending: listPending,
        isPlaceholderData: isListChanging,
        isError: isListError,
        refetch: refetchList,
    } = useClassSchedule({
        academicYear: selectedYear === "ALL" ? undefined : selectedYear,
        academicTerm: selectedTerm === "ALL" ? undefined : selectedTerm,
    });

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

    // Only these can get a class; the backend refuses the others
    const schedulableCourses = offeredCourses.filter(
        (offeredCourse) =>
            offeredCourse.termId === currentTerm?.id &&
            offeredCourse.status !== "CANCELLED" &&
            offeredCourse.status !== "COMPLETED",
    );

    const filteredSchedules = useMemo(() => {
        const searchValue = search.toLowerCase();
        const listSchedules: ClassScheduleItem[] = listResponse?.data ?? [];

        return listSchedules.filter((schedule) => {
            const matchesDiscipline =
                !staffDisciplineId ||
                schedule.offeredCourse.disciplineId === staffDisciplineId;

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

            return (
                matchesDiscipline && matchesSearch && matchesDay && matchesStatus
            );
        }).sort(
            (a, b) =>
                dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day) ||
                sortByStartTime(a, b),
        );
    }, [listResponse, staffDisciplineId, search, selectedDay, selectedStatus]);

    // Deleting the last row of the last page must not leave an empty page
    const totalPages = Math.max(Math.ceil(filteredSchedules.length / limit), 1);
    const page = Math.min(pageSet, totalPages);
    const pageSchedules = filteredSchedules.slice(
        (page - 1) * limit,
        page * limit,
    );

    // Changing a filter sends the user back to page 1
    const withPageReset = (setValue: (value: string) => void) =>
        (value: string) => {
            setValue(value);
            setPage(1);
        };

    const activeCount = schedules.filter(
        (item) => item.isActive !== false,
    ).length;

    const inactiveCount = schedules.length - activeCount;

    const classroomCount = new Set(
        schedules.map((item) => item.classroom.id),
    ).size;

    const tableLoading = listPending || isListChanging || isAuthPending;

    if (isError || isListError) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 rounded-xl border bg-card p-8 text-center">
                <CalendarDays className="h-12 w-12 text-red-400" />

                <div>
                    <h2 className="font-semibold text-foreground">
                        Failed to load class schedules
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Something went wrong while retrieving schedules.
                    </p>
                </div>

                <Button
                    onClick={() => {
                        void refetch();
                        void refetchList();
                    }}
                >
                    <RefreshCw />
                    Try again
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-primary/10 p-2">
                            <CalendarDays className="h-6 w-6 text-primary" />
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Class Schedule Management
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Manage weekly class schedules, course timings and
                        classroom allocations.
                    </p>
                </div>

                {isTermRunning && (
                    <div className="flex flex-wrap gap-3 lg:shrink-0 lg:flex-nowrap">
                        <AutoScheduleDialog />
                        <CreateClassScheduleDialog
                            offeredCourses={schedulableCourses}
                            isLoading={courseLoading}
                        />
                    </div>
                )}
            </div>

            {!termsLoading && !isTermRunning && (
                <ReviewNotice tone="warning">
                    {currentTerm
                        ? `Classes can be scheduled once registration for ${currentTerm.name} (${currentTerm.academicSession}) is open. The super admin changes this in Term Management.`
                        : "There is no current term, so classes cannot be scheduled."}
                </ReviewNotice>
            )}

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
                    <h2 className="text-lg font-semibold text-foreground">
                        All Class Schedules
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        View and filter all scheduled courses.
                    </p>
                </div>

                <ClassScheduleFilters
                    search={search}
                    onSearchChange={withPageReset(setSearch)}
                    year={selectedYear}
                    onYearChange={withPageReset(setSelectedYear)}
                    term={selectedTerm}
                    onTermChange={withPageReset(setSelectedTerm)}
                    day={selectedDay}
                    onDayChange={withPageReset(setSelectedDay)}
                    status={selectedStatus}
                    onStatusChange={withPageReset(setSelectedStatus)}
                />

                {courseLoading && (
                    <p className="text-xs text-muted-foreground">
                        Loading offered courses...
                    </p>
                )}

                <ClassScheduleTable
                    schedules={pageSchedules}
                    isLoading={tableLoading}
                />

                {!tableLoading && (
                    <DataPagination
                        totalItems={filteredSchedules.length}
                        syncUrl={false}
                        page={page}
                        limit={limit}
                        onPageChange={setPage}
                        onLimitChange={setLimit}
                        itemLabel="class schedules"
                    />
                )}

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