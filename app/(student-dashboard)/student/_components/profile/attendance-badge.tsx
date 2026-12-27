import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
    getAttendanceLevel,
    type AttendanceLevel,
} from "@/lib/attendance.utils";
import { ICourseAttendance } from "@/types/attendance.types";
import AttendanceProgressBar from "../attendance/attendance-progress-bar";


const LEVEL_STYLES: Record<AttendanceLevel, string> = {
    LOW: "bg-red-50 text-red-700 border-red-200",
    WARNING: "bg-amber-50 text-amber-700 border-amber-200",
    GOOD: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const LEVEL_HINT: Record<AttendanceLevel, string> = {
    LOW: "Low attendance",
    WARNING: "Needs attention",
    GOOD: "Good attendance",
};

interface Props {
    attendance?: ICourseAttendance;
    /** Show the warning text next to the percentage */
    showHint?: boolean;
    /** Show the progress bar under the badge (default: true) */
    showBar?: boolean;
}

export default function AttendanceBadge({
    attendance,
    showHint = false,
    showBar = true,
}: Props) {
    if (!attendance || attendance.attendancePercentage === null) {
        return (
            <div className="w-full max-w-[220px] space-y-1.5">
                <Badge variant="outline" className="w-fit rounded-lg border-border bg-muted/50 px-2 text-[11px] text-muted-foreground">
                    No classes yet
                </Badge>
                {showBar && <AttendanceProgressBar value={0} />}
            </div>
        );
    }

    const percentage = attendance.attendancePercentage;
    const level = getAttendanceLevel(percentage);

    return (
        <div className="w-full max-w-[220px] space-y-1.5">
            <Badge
                variant="outline"
                title={`${attendance.totalPresent} present / ${attendance.totalConductedLectures} lectures`}
                className={`w-fit gap-1 rounded-lg px-2 text-[11px] font-semibold ${LEVEL_STYLES[level]}`}
            >
                {level === "LOW" && <AlertTriangle size={12} />}
                {percentage}%
                {showHint && <span className="font-medium">· {LEVEL_HINT[level]}</span>}
            </Badge>

            {showBar && <AttendanceProgressBar value={percentage} />}
        </div>
    );
}