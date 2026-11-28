"use client";

import { ClassState } from "@/lib/schedule.utils";
import { ClassScheduleItem } from "@/types/schedule.types";
import { Building2, Clock, DoorOpen, ClipboardCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useUserProfile } from "@/hooks/user.hook";

interface Props {
    item: ClassScheduleItem;
    /** Only passed for today's classes */
    state?: ClassState;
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
        pill: "bg-sky-50 text-sky-700 ring-sky-600/25",
        dot: "bg-sky-500",
    },
    ended: {
        label: "Ended",
        pill: "bg-slate-100 text-slate-500 ring-slate-500/25",
        dot: "bg-slate-400",
    },
};

export default function ScheduleCard({ item, state }: Props) {
    const router = useRouter();

    const { course } = item.offeredCourse;
    const { classroom } = item;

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
            className={`flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center ${state === "ended"
                ? "border-slate-200 opacity-70"
                : state === "ongoing"
                    ? "border-emerald-300 ring-1 ring-emerald-200"
                    : "border-slate-200"
                }`}
        >
            {/* Time */}
            <div className="flex shrink-0 items-center gap-3 sm:w-44">
                <div className="rounded-lg bg-cyan-50 p-2.5 text-cyan-700">
                    <Clock className="size-5" />
                </div>

                <div>
                    <p className="text-sm font-bold text-slate-900">
                        {item.startTime}
                    </p>
                    <p className="text-xs text-slate-500">
                        to {item.endTime}
                    </p>
                </div>
            </div>

            {/* Course */}
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#075477] px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-white">
                        {course.courseCode}
                    </span>

                    <span className="text-xs font-medium text-slate-500">
                        {course.credit} credits ·{" "}
                        {item.offeredCourse.academicYear},{" "}
                        {item.offeredCourse.academicTerm}
                    </span>
                </div>

                <h3 className="mt-1 break-words font-bold text-slate-900">
                    {course.title}
                </h3>
            </div>

            {/* Room */}
            <div className="space-y-1 text-sm text-slate-600 sm:w-56">
                <p className="flex items-center gap-2 font-semibold text-slate-800">
                    <DoorOpen className="size-4 shrink-0 text-slate-400" />
                    Room {classroom.roomNo} · Floor {classroom.floorNo}
                </p>

                <p className="flex items-start gap-2 text-xs">
                    <Building2 className="mt-0.5 size-4 shrink-0 text-slate-400" />
                    <span>
                        {classroom.academicBuilding.name},{" "}
                        {classroom.academicBuilding.location}
                    </span>
                </p>
            </div>

            {/* State */}
            {stateStyle && (
                <span
                    className={`inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${stateStyle.pill}`}
                >
                    <span
                        className={`mr-1.5 size-1.5 rounded-full ${stateStyle.dot}`}
                    />
                    {stateStyle.label}
                </span>
            )}

            {/* Take Attendance: enabled only for today's classes */}
            <span
                title={
                    isToday
                        ? undefined
                        : "Attendance can only be taken on the day of the class"
                }
                className="shrink-0"
            >
                {
                    user.role === 'TEACHER' && <Button
                        onClick={handleTakeAttendance}
                        isDisabled={!isToday}
                        size="sm"
                        className="bg-[#00aeef] text-white hover:bg-[#009bd5] disabled:opacity-50"
                    >
                        <ClipboardCheck className="mr-2 size-4" />
                        Take Attendance
                    </Button>
                }

            </span>
        </article>
    );
}