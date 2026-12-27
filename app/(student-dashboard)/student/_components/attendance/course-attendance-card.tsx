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
        <Card className="gap-0 py-0 hover:shadow-md">
            <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                            <BookOpen size={20} />
                        </div>
                        <div className="min-w-0">
                            <p className="break-words text-sm font-semibold text-foreground">{row.title}</p>
                            <Badge variant="outline" className="mt-1 text-[10px]">{row.courseCode}</Badge>
                        </div>
                    </div>

                    <p className={`shrink-0 text-2xl font-bold ${noClasses ? "text-muted-foreground/70" : colors.text}`}>
                        {row.percentage}%
                    </p>
                </div>

                <AttendanceProgressBar value={row.percentage} />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>
                        {noClasses
                            ? "No classes conducted yet"
                            : `${row.totalPresent} present · ${row.totalAbsent} absent · ${row.totalConductedLectures} lectures`}
                    </span>

                    {!noClasses && (
                        <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-semibold ${colors.bg} ${colors.text}`}>
                            {level === "LOW" && <AlertTriangle size={12} />}
                            {colors.label}
                        </span>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}