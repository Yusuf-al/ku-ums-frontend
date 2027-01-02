"use client";

import { ClassState } from "@/lib/schedule.utils";
import { shortDate, takesPlace, type ClassNotice, type DatedClass } from "@/lib/class-changes";
import { ClassScheduleItem } from "@/types/schedule.types";
import { Building2, CalendarClock, Clock, DoorOpen, ClipboardCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useUserProfile } from "@/hooks/user.hook";

interface Props {
    item: DatedClass<ClassScheduleItem>;
    /** Only passed for today's classes */
    state?: ClassState;
    /** Opens the form to cancel or move this class */
    onChange?: () => void;
}

const STATE_STYLES: Record<
    ClassState,
    { label: string; pill: string; dot: string }
> = {
    ongoing: {
        label: "Ongoing",
        pill: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
        dot: "bg-emerald-500",
    },
    upcoming: {
        label: "Upcoming",
        pill: "bg-secondary text-primary ring-primary/25",
        dot: "bg-secondary0",
    },
    ended: {
        label: "Ended",
        pill: "bg-muted text-muted-foreground ring-slate-500/25",
        dot: "bg-slate-400",
    },
};

const NOTICES: Record<ClassNotice, { label: string; pill: string }> = {
    CANCELLED: { label: "Cancelled", pill: "bg-red-50 text-red-700 ring-red-600/25" },
    MOVED_AWAY: { label: "Moved", pill: "bg-amber-50 text-amber-800 ring-amber-600/25" },
    MOVED_HERE: { label: "New time", pill: "bg-amber-50 text-amber-800 ring-amber-600/25" },
};

/** Where the class went, or where it came from */
function changeText({ notice, change }: Props["item"]) {
    if (!change) return null;
    const text =
        notice === "MOVED_AWAY" && change.newDate
            ? `Moved to ${shortDate(change.newDate)}, ${change.newStartTime}, room ${change.newClassroom?.roomNo}.`
            : notice === "MOVED_HERE"
                ? `Instead of ${shortDate(change.date)}.`
                : "";
    return [text, change.note].filter(Boolean).join(" ");
}

export default function ScheduleCard({ item, state: todayState, onChange }: Props) {
    const router = useRouter();

    const { course } = item.offeredCourse;
    const { classroom } = item;

    const isHeld = takesPlace(item);
    const notice = item.notice ? NOTICES[item.notice] : null;
    const noticeText = changeText(item);
    // A cancelled class is not upcoming or ongoing
    const state = isHeld ? todayState : undefined;

    const stateStyle = state ? STATE_STYLES[state] : null;

    // `state` is only passed for today's classes, so this means "the class is today".
    // Today's classes stay clickable in every state (even after they ended),
    // classes of other days are disabled.
    const isToday = state !== undefined;

    const { data } = useUserProfile()
    const user = data?.data

    const handleTakeAttendance = () => {
        if (!isToday) return;

        router.push(`/teacher/dashboard/attendance/${item.id}`);
    };

    return (
        <article
            className={`flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center ${state === "ended" || !isHeld
                ? "border-border opacity-70"
                : state === "ongoing"
                    ? "border-emerald-300 ring-1 ring-emerald-200"
                    : "border-border"
                }`}
        >
            {/* Time */}
            <div className="flex shrink-0 items-center gap-3 sm:w-44">
                <div className="rounded-lg bg-secondary p-2.5 text-primary">
                    <Clock className="size-5" />
                </div>

                <div>
                    <p className={`text-sm font-bold text-foreground ${isHeld ? "" : "line-through"}`}>
                        {item.startTime}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        to {item.endTime}
                    </p>
                </div>
            </div>

            {/* Course */}
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-primary px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {course.courseCode}
                    </span>

                    <span className="text-xs font-medium text-muted-foreground">
                        {course.credit} credits ·{" "}
                        {item.offeredCourse.academicYear},{" "}
                        {item.offeredCourse.academicTerm}
                    </span>
                </div>

                <h3 className="mt-1 break-words font-bold text-foreground">
                    {course.title}
                </h3>

                {noticeText && (
                    <p className="mt-1 break-words text-xs font-medium text-amber-800">{noticeText}</p>
                )}
            </div>

            {/* Room */}
            <div className="space-y-1 text-sm text-muted-foreground sm:w-56">
                <p className="flex items-center gap-2 font-semibold text-foreground">
                    <DoorOpen className="size-4 shrink-0 text-muted-foreground/70" />
                    Room {classroom.roomNo} · Floor {classroom.floorNo}
                </p>

                <p className="flex items-start gap-2 text-xs">
                    <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground/70" />
                    <span>
                        {classroom.academicBuilding.name},{" "}
                        {classroom.academicBuilding.location}
                    </span>
                </p>
            </div>

            {/* Cancelled or moved */}
            {notice && (
                <span
                    className={`inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${notice.pill}`}
                >
                    {notice.label}
                </span>
            )}

            {/* State */}
            {stateStyle && (
                <span
                    className={`inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${stateStyle.pill}`}
                >
                    <span
                        className={`mr-1.5 size-1.5 rounded-full ${stateStyle.dot}`}
                    />
                    {stateStyle.label}
                </span>
            )}

            {/* The teacher's buttons */}
            {(user?.role === 'TEACHER' || onChange) && (
                <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-stretch">
                    {/* Take attendance: only for today's classes */}
                    {user?.role === 'TEACHER' && (
                        <span
                            title={
                                isToday
                                    ? undefined
                                    : "Attendance can only be taken on the day of the class"
                            }
                        >
                            <Button
                                className="w-full"
                                onClick={handleTakeAttendance}
                                isDisabled={!isToday}
                                size="sm"
                            >
                                <ClipboardCheck />
                                Take attendance
                            </Button>
                        </span>
                    )}

                    {onChange && (
                        <Button variant="outline" size="sm" onClick={onChange}>
                            <CalendarClock />
                            {notice ? "Change again" : "Cancel or move"}
                        </Button>
                    )}
                </div>
            )}
        </article>
    );
}