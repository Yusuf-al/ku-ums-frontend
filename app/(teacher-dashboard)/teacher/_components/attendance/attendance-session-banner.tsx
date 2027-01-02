import type { LucideIcon } from "lucide-react";
import { AlertTriangle, BookOpen, CalendarDays, Clock, MapPin, Users } from "lucide-react";

import type { OfferedCourseDetails } from "@/types/course.types";
import type { ClassScheduleItem } from "@/types/schedule.types";

interface AttendanceSessionBannerProps {
    course: OfferedCourseDetails;
    schedule: ClassScheduleItem;
    totalStudents: number;
    isScheduledToday: boolean;
    /** Today's class was cancelled or moved to another date */
    isChangedToday?: boolean;
}

const toTitleCase = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

function HeroStat({
    icon: Icon,
    label,
    value,
}: {
    icon: LucideIcon;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Icon className="size-5" />
            </div>
            <div className="min-w-0">
                <p className="break-words text-sm font-bold leading-tight">{value}</p>
                <p className="mt-1 text-xs font-medium text-white/80">{label}</p>
            </div>
        </div>
    );
}

export default function AttendanceSessionBanner({
    course,
    schedule,
    totalStudents,
    isScheduledToday,
    isChangedToday,
}: AttendanceSessionBannerProps) {
    return (
        <section className="relative overflow-hidden rounded-xl bg-hero p-4 text-white shadow-sm sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.08]" />

            <div className="relative space-y-5">
                {/* Course */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                        <p className="font-mono text-sm font-semibold text-white/85">
                            {course.course.courseCode}
                        </p>

                        <h1 className="mt-1 break-words text-xl font-bold tracking-tight sm:text-2xl">
                            {course.course.title}
                        </h1>

                        <p className="mt-1 text-sm text-white/85">{course.discipline.name}</p>
                    </div>

                    <div className="rounded-xl bg-white/15 px-4 py-2 text-center ring-1 ring-white/20">
                        <p className="text-2xl font-bold leading-none">{course.course.credit}</p>
                        <p className="mt-1 text-[10px] font-bold text-white/85">
                            Credits
                        </p>
                    </div>
                </div>

                {/* Course + class session details */}
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    {/* <HeroStat icon={BookOpen} label="Academic term" value={course.term.name} />
                    <HeroStat icon={CalendarDays} label="Academic session" value={course.term.academicSession} /> */}
                    <HeroStat icon={Users} label="Registered students" value={String(totalStudents)} />
                    <HeroStat icon={CalendarDays} label="Class day" value={toTitleCase(schedule.day)} />
                    <HeroStat icon={Clock} label="Class time" value={`${schedule.startTime} - ${schedule.endTime}`} />
                    <HeroStat
                        icon={MapPin}
                        label="Room"
                        value={`${schedule.classroom.roomNo}, ${schedule.classroom.academicBuilding.name}`}
                    />
                </div>

                <p className="text-sm text-white/85">
                    Attendance will be recorded for this class session.
                </p>

                {!isScheduledToday && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200/60 bg-amber-100 p-3 text-sm text-amber-900">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                        <p>
                            {isChangedToday
                                ? "Today's class was cancelled or moved, so attendance cannot be taken."
                                : `This class is scheduled on ${toTitleCase(schedule.day)}, which is not today.`}
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}