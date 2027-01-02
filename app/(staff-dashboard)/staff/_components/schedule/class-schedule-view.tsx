"use client";

import { AlertCircle, CalendarClock, CalendarDays, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getClassState, getUpcomingDays, sortByStartTime, UPCOMING_DAYS_COUNT } from "@/lib/schedule.utils";
import { classesOnDate, takesPlace, toDateKey } from "@/lib/class-changes";
import type { ClassScheduleResponse } from "@/types/schedule.types";

import ScheduleDaySection from "./schedule-day-section";

type ClassScheduleItem = ClassScheduleResponse["data"][number];

interface ClassScheduleViewProps {
    /** Schedules for the signed-in user (teacher or student), fetched by the page. */
    schedules: ClassScheduleItem[];
    isPending: boolean;
    isError: boolean;
    onRetry: () => void;
    /** How many days to show, today included */
    dayCount?: number;
    /** Opens the form to cancel or move a class. `date` is the date of the weekly class. */
    onChangeClass?: (classScheduleId: string, date: string) => void;
}

export default function ClassScheduleView({
    schedules,
    isPending,
    isError,
    onRetry,
    dayCount = UPCOMING_DAYS_COUNT,
    onChangeClass,
}: ClassScheduleViewProps) {
    // Today and the days after it, each with its own classes sorted by time
    const now = new Date();
    const groups = getUpcomingDays(dayCount, now).map((day) => ({
        day,
        classes: classesOnDate(schedules, toDateKey(day.date)).sort(sortByStartTime),
    }));

    // In a long list, days without classes only take up space
    const shownGroups =
        dayCount > UPCOMING_DAYS_COUNT
            ? groups.filter(({ day, classes }) => day.isToday || classes.length > 0)
            : groups;

    const totalClasses = groups.reduce((sum, group) => sum + group.classes.filter(takesPlace).length, 0);
    const todayClasses = (groups[0]?.classes ?? []).filter(takesPlace);

    // First class that has not ended yet
    const nextClass = groups
        .flatMap(({ day, classes }) =>
            classes
                .filter(takesPlace)
                .filter((item) => !day.isToday || getClassState(item, now) !== "ended")
                .map((item) => ({ day, item }))
        )[0];

    return (
        <main>
            <div className="space-y-5">
                {/* Page heading */}
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-secondary p-2.5 text-primary">
                        <CalendarClock className="h-5 w-5" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Class Schedule
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Your classes for the next {dayCount} days
                        </p>
                    </div>
                </div>

                {/* Loading */}
                {isPending && (
                    <div className="space-y-4">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="h-24 animate-pulse rounded-xl border border-border bg-card"
                            />
                        ))}
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-4 font-semibold text-foreground">
                            Failed to load class schedule
                        </h3>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Something went wrong while fetching your schedule.
                        </p>

                        <Button variant="outline" className="mt-4" onClick={onRetry}>
                            Try again
                        </Button>
                    </div>
                )}

                {/* Content */}
                {!isPending && !isError && (
                    <>
                        {/* Summary */}
                        <div className="grid gap-4 sm:grid-cols-3">
                            <StatCard
                                icon={<CalendarDays className="h-5 w-5" />}
                                label={`Classes in next ${dayCount} days`}
                                value={String(totalClasses)}
                            />
                            <StatCard
                                icon={<CalendarClock className="h-5 w-5" />}
                                label="Classes today"
                                value={String(todayClasses.length)}
                            />
                            <StatCard
                                icon={<Clock className="h-5 w-5" />}
                                label="Next class"
                                value={
                                    nextClass
                                        ? `${nextClass.item.offeredCourse.course.courseCode} · ${nextClass.item.startTime}`
                                        : "None"
                                }
                                small
                            />
                        </div>

                        {/* Days */}
                        {totalClasses === 0 && (
                            <p className="rounded-xl border border-dashed border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
                                You have no classes in the next {dayCount} days.
                            </p>
                        )}

                        <div className="space-y-6">
                            {shownGroups.map(({ day, classes }) => (
                                <ScheduleDaySection
                                    key={day.date.toISOString()}
                                    day={day}
                                    classes={classes}
                                    now={now}
                                    onChangeClass={onChangeClass}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}

function StatCard({
    icon,
    label,
    value,
    small,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    small?: boolean;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="rounded-xl bg-secondary p-2.5 text-primary">{icon}</div>

            <div className="min-w-0">
                <p
                    className={`truncate font-bold leading-none text-foreground ${small ? "text-base" : "text-2xl"
                        }`}
                >
                    {value}
                </p>
                <p className="mt-1 truncate text-xs font-medium text-muted-foreground">{label}</p>
            </div>
        </div>
    );
}