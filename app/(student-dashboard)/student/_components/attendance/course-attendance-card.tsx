import { AlertTriangle, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getAttendanceLevel, LEVEL_COLORS } from "@/lib/attendance.utils";
import AttendanceProgressBar from "./attendance-progress-bar";

export interface CourseAttendanceRow {
    id: string;
    courseCode: string;
    title: string;
    credit: string | number;
    totalConductedLectures: number;
    totalPresent: number;
    totalAbsent: number;
    percentage: number; // 0 when the course has no attendance data
}

export default function CourseAttendanceCard({ row }: { row: CourseAttendanceRow }) {
    const level = getAttendanceLevel(row.percentage);
    const colors = LEVEL_COLORS[level];
    const noClasses = row.totalConductedLectures === 0;

    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E5F7FD] text-[#00AEEF]">
                            <BookOpen size={20} />
                        </div>
                        <div className="min-w-0">
                            <p className="break-words text-sm font-semibold text-[#17364D]">{row.title}</p>
                            <Badge variant="outline" className="mt-1 text-[10px]">{row.courseCode}</Badge>
                        </div>
                    </div>

                    <p className={`shrink-0 text-2xl font-extrabold ${noClasses ? "text-slate-400" : colors.text}`}>
                        {row.percentage}%
                    </p>
                </div>

                <AttendanceProgressBar value={row.percentage} />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                        {noClasses
                            ? "No classes conducted yet"
                            : `${row.totalPresent} present · ${row.totalAbsent} absent · ${row.totalConductedLectures} lectures`}
                    </span>

                    {!noClasses && (
                        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${colors.bg} ${colors.text}`}>
                            {level === "LOW" && <AlertTriangle size={12} />}
                            {colors.label}
                        </span>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}