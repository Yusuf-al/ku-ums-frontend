import { CheckCircle2, ClipboardList, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getAttendanceLevel, LEVEL_COLORS } from "@/lib/attendance.utils";
import AttendanceProgressBar from "./attendance-progress-bar";

interface Props {
    percentage: number;
    totalLectures: number;
    totalPresent: number;
    totalAbsent: number;
}

export default function AttendanceOverviewCard({ percentage, totalLectures, totalPresent, totalAbsent }: Props) {
    const colors = LEVEL_COLORS[getAttendanceLevel(percentage)];

    const stats = [
        { label: "Total lectures", value: totalLectures, icon: ClipboardList, className: "text-[#00AEEF] bg-[#E5F7FD]" },
        { label: "Present", value: totalPresent, icon: CheckCircle2, className: "text-emerald-600 bg-emerald-50" },
        { label: "Absent", value: totalAbsent, icon: XCircle, className: "text-red-600 bg-red-50" },
    ];

    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardContent className="grid gap-6 p-6 lg:grid-cols-2 lg:items-center">
                <div className="space-y-3">
                    <p className="text-sm text-slate-500">Overall attendance</p>
                    <p className={`text-4xl font-extrabold tracking-tight ${colors.text}`}>{percentage}%</p>
                    <AttendanceProgressBar value={percentage} />
                    <p className="text-xs text-slate-500">
                        {colors.label} · the line on each bar marks the 75% minimum
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    {stats.map(({ label, value, icon: Icon, className }) => (
                        <div key={label} className="rounded-xl border border-slate-100 p-3">
                            <span className={`inline-flex rounded-lg p-2 ${className}`}><Icon size={18} /></span>
                            <p className="mt-2 text-xl font-bold text-[#17364D]">{value}</p>
                            <p className="text-[11px] text-slate-500">{label}</p>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}