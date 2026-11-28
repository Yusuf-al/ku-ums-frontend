import { getAttendanceLevel, LEVEL_COLORS } from "@/lib/attendance.utils";

export default function AttendanceProgressBar({ value }: { value: number }) {
    const percentage = Math.min(100, Math.max(0, value));
    const colors = LEVEL_COLORS[getAttendanceLevel(percentage)];

    return (
        <div
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        >
            <div
                className={`h-full rounded-full transition-all duration-500 ${colors.bar}`}
                style={{ width: `${percentage}%` }}
            />
            {/* 75% minimum marker */}
            <div className="absolute inset-y-0 left-[75%] w-px bg-slate-400/60" />
        </div>
    );
}