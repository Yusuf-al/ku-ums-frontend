"use client";

import { useId, useState } from "react";

import { Label } from "@/components/ui/label";
import { useAcademicBuildings, useClassrooms } from "@/hooks/classroom.hook";
import { formatStatus } from "@/lib/formatStatus";
import {
    CLASS_DAYS,
    findOverlapping,
    formatClassTime,
    getTeacherConflicts,
    isTimeRange,
    type IScheduleCourse,
} from "@/lib/schedule.conflicts";
import { timeToMinutes } from "@/lib/schedule.utils";
import { TIME_SLOTS } from "@/lib/utils";
import type { IAcademicBuilding, IClassroom } from "@/types/classroom.types";
import type { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types";

import { ScheduleError } from "./schedule-dialog-shell";

export const scheduleSelectClass =
    "h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-muted/50 disabled:text-muted-foreground/70";

export interface IScheduleSlotValue {
    days: DayOfWeek[];
    startTime: string;
    endTime: string;
    /** Only a filter for the rooms, never sent to the backend */
    buildingId: string;
    classroomId: string;
}

/** What still has to change before the class can be saved, or null */
export function getSlotProblem(
    slot: IScheduleSlotValue,
    course: IScheduleCourse,
    schedules: ClassScheduleItem[],
) {
    if (!slot.days.length) return "Choose at least one day";
    if (!isTimeRange(slot.startTime, slot.endTime)) {
        return "Choose the start and end time";
    }
    const overlapping = findOverlapping(schedules, slot);
    if (getTeacherConflicts(course, overlapping).length) {
        return "The teacher is busy at this time";
    }
    if (!slot.classroomId) return "Choose a room";
    if (overlapping.some((item) => item.classroom.id === slot.classroomId)) {
        return "The chosen room is booked at this time";
    }
    return null;
}

/** 90 -> "1 h 30 min" */
const formatDuration = (minutes: number) =>
    [
        minutes >= 60 && `${Math.floor(minutes / 60)} h`,
        minutes % 60 > 0 && `${minutes % 60} min`,
    ]
        .filter(Boolean)
        .join(" ");

interface ScheduleSlotFieldsProps {
    value: IScheduleSlotValue;
    onChange: (patch: Partial<IScheduleSlotValue>) => void;
    course: IScheduleCourse;
    /** Classes of all disciplines, without the class that is being edited */
    schedules: ClassScheduleItem[];
    /** Days that cannot be chosen, with the reason */
    blockedDays: Partial<Record<DayOfWeek, string>>;
    singleDay?: boolean;
    disabled?: boolean;
}

export function ScheduleSlotFields({
    value,
    onChange,
    course,
    schedules,
    blockedDays,
    singleDay = false,
    disabled = false,
}: ScheduleSlotFieldsProps) {
    const id = useId();
    const [onlyFree, setOnlyFree] = useState(true);

    const { data: buildingsResponse, isPending: buildingsLoading } =
        useAcademicBuildings();
    const { data: classroomsResponse, isPending: roomsLoading } =
        useClassrooms();

    const buildings: IAcademicBuilding[] = buildingsResponse?.data ?? [];
    const allRooms: IClassroom[] = classroomsResponse?.data ?? [];

    const { days, startTime, endTime, classroomId } = value;
    const buildingId =
        value.buildingId ||
        allRooms.find((room) => room.id === classroomId)?.academicBuilding.id ||
        "";

    const hasTime = days.length > 0 && isTimeRange(startTime, endTime);
    const overlapping = findOverlapping(schedules, value);
    const teacherConflicts = getTeacherConflicts(course, overlapping);

    const rooms = allRooms
        .filter((room) => room.academicBuilding.id === buildingId)
        .sort(
            (a, b) =>
                a.floorNo - b.floorNo ||
                a.roomNo.localeCompare(b.roomNo, undefined, { numeric: true }),
        )
        .map((room) => ({
            ...room,
            bookings: overlapping.filter(
                (item) => item.classroom.id === room.id,
            ),
        }));
    const isFree = (room: (typeof rooms)[number]) =>
        room.status === "AVAILABLE" && !room.bookings.length;
    const freeCount = rooms.filter(isFree).length;
    // The chosen room stays visible, also when a new time makes it unavailable
    const visibleRooms = rooms.filter(
        (room) => !onlyFree || isFree(room) || room.id === classroomId,
    );

    const toggleDay = (day: DayOfWeek) => {
        if (singleDay) return onChange({ days: [day] });
        onChange({
            days: days.includes(day)
                ? days.filter((item) => item !== day)
                : CLASS_DAYS.filter((item) => item === day || days.includes(item)),
        });
    };

    // An older class can have a time that is not in the list
    const timeOptions = (current: string) =>
        [...new Set([...TIME_SLOTS, ...(current ? [current] : [])])].sort(
            (a, b) => timeToMinutes(a) - timeToMinutes(b),
        );

    return (
        <div className="space-y-5">
            {/* Days */}
            <fieldset className="space-y-2" disabled={disabled}>
                <legend className="text-sm font-medium">
                    {singleDay ? "Day" : "Days"}
                    {!singleDay && (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                            Choose every day that has this same time and room
                        </span>
                    )}
                </legend>
                <div className="flex flex-wrap gap-2">
                    {CLASS_DAYS.map((day) => {
                        const selected = days.includes(day);
                        return (
                            <button
                                key={day}
                                type="button"
                                aria-pressed={selected}
                                disabled={!!blockedDays[day] && !selected}
                                onClick={() => toggleDay(day)}
                                className={`rounded-full border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-50 ${selected
                                    ? "border-primary bg-primary text-white"
                                    : "bg-card text-foreground hover:border-primary"
                                    }`}
                            >
                                {formatStatus(day)}
                            </button>
                        );
                    })}
                </div>
                {CLASS_DAYS.filter((day) => blockedDays[day]).map((day) => (
                    <p key={day} className="text-xs text-muted-foreground">
                        {formatStatus(day)}: {blockedDays[day]}
                    </p>
                ))}
            </fieldset>

            {/* Time */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor={`${id}-start`}>Start time</Label>
                    <select
                        id={`${id}-start`}
                        value={startTime}
                        disabled={disabled}
                        onChange={(e) =>
                            onChange({
                                startTime: e.target.value,
                                ...(!isTimeRange(e.target.value, endTime) && {
                                    endTime: "",
                                }),
                            })
                        }
                        className={scheduleSelectClass}
                    >
                        <option value="">Select start time</option>
                        {timeOptions(startTime)
                            .slice(0, -1)
                            .map((time) => (
                                <option key={time} value={time}>
                                    {time}
                                </option>
                            ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor={`${id}-end`}>End time</Label>
                    <select
                        id={`${id}-end`}
                        value={endTime}
                        disabled={disabled || !startTime}
                        onChange={(e) => onChange({ endTime: e.target.value })}
                        className={scheduleSelectClass}
                    >
                        <option value="">
                            {startTime
                                ? "Select end time"
                                : "Select the start time first"}
                        </option>
                        {timeOptions(endTime)
                            .filter((time) => isTimeRange(startTime, time))
                            .map((time) => (
                                <option key={time} value={time}>
                                    {time} (
                                    {formatDuration(
                                        timeToMinutes(time) -
                                        timeToMinutes(startTime),
                                    )}
                                    )
                                </option>
                            ))}
                    </select>
                </div>
            </div>

            {teacherConflicts.map((message) => (
                <ScheduleError key={message}>{message}</ScheduleError>
            ))}

            {/* Room */}
            <div className="space-y-2">
                <Label htmlFor={`${id}-building`}>Building</Label>
                <select
                    id={`${id}-building`}
                    value={buildingId}
                    disabled={disabled || buildingsLoading}
                    onChange={(e) =>
                        onChange({ buildingId: e.target.value, classroomId: "" })
                    }
                    className={scheduleSelectClass}
                >
                    <option value="">
                        {buildingsLoading
                            ? "Loading buildings..."
                            : "Select a building"}
                    </option>
                    {buildings.map((building) => (
                        <option key={building.id} value={building.id}>
                            {building.name}
                        </option>
                    ))}
                </select>
            </div>

            <fieldset className="space-y-2" disabled={disabled}>
                <legend className="text-sm font-medium">Room</legend>

                {!hasTime || !buildingId ? (
                    <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
                        Choose the day, time and building to see which rooms are
                        free.
                    </p>
                ) : roomsLoading ? (
                    <p className="text-sm text-muted-foreground">
                        Loading rooms...
                    </p>
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <p className="text-muted-foreground">
                                {freeCount} of {rooms.length} rooms are free at
                                this time
                            </p>
                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={onlyFree}
                                    onChange={(e) => setOnlyFree(e.target.checked)}
                                    className="h-4 w-4 accent-brand"
                                />
                                Show only free rooms
                            </label>
                        </div>

                        {visibleRooms.length > 0 && (
                            <div className="grid max-h-64 gap-2 overflow-y-auto rounded-lg border bg-muted/50 p-2 sm:grid-cols-2">
                                {visibleRooms.map((room) => {
                                    const free = isFree(room);
                                    const selected = room.id === classroomId;
                                    return (
                                        <label
                                            key={room.id}
                                            className={`flex items-start gap-3 rounded-lg border bg-card p-3 text-sm ${free
                                                ? "cursor-pointer hover:border-primary"
                                                : "cursor-not-allowed"
                                                } ${selected && free ? "border-primary ring-1 ring-primary" : ""} ${selected && !free ? "border-destructive" : ""}`}
                                        >
                                            <input
                                                type="radio"
                                                name={`${id}-room`}
                                                checked={selected}
                                                disabled={!free}
                                                onChange={() =>
                                                    onChange({
                                                        buildingId,
                                                        classroomId: room.id,
                                                    })
                                                }
                                                className="mt-0.5 h-4 w-4 accent-brand"
                                            />
                                            <span className="min-w-0">
                                                <span
                                                    className={`block font-medium ${free ? "text-foreground" : "text-muted-foreground"}`}
                                                >
                                                    Room {room.roomNo}
                                                </span>
                                                <span className="block text-xs text-muted-foreground">
                                                    {room.floorNo === 0
                                                        ? "Ground floor"
                                                        : `Floor ${room.floorNo}`}
                                                    {room.capacity
                                                        ? `, ${room.capacity} seats`
                                                        : ""}
                                                </span>
                                                {room.bookings.map((item) => (
                                                    <span
                                                        key={item.id}
                                                        className="mt-1 block text-xs text-destructive"
                                                    >
                                                        Booked for{" "}
                                                        {
                                                            item.offeredCourse.course
                                                                .courseCode
                                                        }
                                                        : {formatClassTime(item)}
                                                    </span>
                                                ))}
                                                {room.status !== "AVAILABLE" && (
                                                    <span className="mt-1 block text-xs text-destructive">
                                                        {formatStatus(room.status)}
                                                    </span>
                                                )}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                        {rooms.length > 0 && freeCount === 0 && (
                            <p className="text-sm text-muted-foreground">
                                Every room in this building is taken. Try another
                                building or time.
                            </p>
                        )}
                    </>
                )}
            </fieldset>
        </div>
    );
}
