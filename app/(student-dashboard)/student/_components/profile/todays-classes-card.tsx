import { MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMinutes, type ClassStatus, type TodayClass } from "@/lib/student-dashboard.utils";
import { ICourseAttendance } from "@/types/attendance.types";
import AttendanceBadge from "./attendance-badge";
import { findCourseAttendance } from "@/lib/attendance.utils";

interface TodaysClassesCardProps {
    classes: TodayClass[];
    dayLabel: string;
    isLoading: boolean;
    attendanceMap: Map<string, ICourseAttendance>
}

const SESSION_STYLES: Record<ClassStatus, { label: string; badge: string; bar: string }> = {
    ONGOING: { label: "Ongoing", badge: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-500" },
    UPCOMING: { label: "Upcoming", badge: "bg-sky-100 text-sky-700", bar: "bg-[#00AEEF]" },
    ENDED: { label: "Ended", badge: "bg-slate-100 text-slate-500", bar: "bg-slate-300" },
};

const ATTENDANCE_STYLES: Record<string, string> = {
    PRESENT: "bg-emerald-50 text-emerald-700 border-emerald-200",
    ABSENT: "bg-red-50 text-red-700 border-red-200",
    LATE: "bg-amber-50 text-amber-700 border-amber-200",
};

const toLabel = (value: string) => value.charAt(0) + value.slice(1).toLowerCase();

export default function TodaysClassesCard({ classes, dayLabel, isLoading, attendanceMap }: TodaysClassesCardProps) {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg text-[#17364D]">Today&apos;s Class Schedule</CardTitle>
                <p className="text-xs text-slate-500">{dayLabel} · all lectures and lab sessions</p>
            </CardHeader>

            <CardContent className="space-y-4">
                {isLoading && <div className="h-20 animate-pulse rounded-xl bg-slate-100" />}

                {!isLoading && classes.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                        No classes scheduled for today.
                    </p>
                )}

                {classes.map((item) => {
                    const session = SESSION_STYLES[item.status];
                    const attendanceStyle = item.attendance
                        ? ATTENDANCE_STYLES[item.attendance] ?? "bg-slate-50 text-slate-700 border-slate-200"
                        : "bg-slate-50 text-slate-500 border-slate-200";

                    return (
                        <div
                            key={item.key}
                            className={`flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center ${item.status === "ENDED" ? "opacity-75" : ""
                                }`}
                        >
                            <div className="min-w-[100px]">
                                <p className="text-sm font-semibold text-[#17364D]">{formatMinutes(item.start)}</p>
                                <p className="mt-1 text-xs text-slate-400">{formatMinutes(item.end)}</p>
                            </div>

                            <div className={`hidden h-11 w-1 rounded-full sm:block ${session.bar}`} />

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-[#17364D]">{item.title}</p>
                                <p className="mt-1 text-xs text-slate-500">{item.courseCode}</p>
                                <div className="mt-2">
                                    <AttendanceBadge
                                        attendance={findCourseAttendance(attendanceMap, item.courseCode)}
                                        showHint
                                    />
                                </div>
                                {item.room && (
                                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                                        <MapPin size={13} /> {item.room}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-row gap-2 sm:flex-col sm:items-end">
                                <Badge className={`w-fit border-0 px-2 rounded-lg text-[11px] hover:bg-inherit ${session.badge}`}>
                                    {session.label}
                                </Badge>
                                <Badge variant="outline" className={`w-fit px-2 rounded-lg text-[11px] ${attendanceStyle}`}>
                                    {item.attendance ? toLabel(item.attendance) : "Not Marked Yet"}
                                </Badge>
                            </div>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}