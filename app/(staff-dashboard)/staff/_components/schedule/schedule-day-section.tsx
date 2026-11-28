import { CalendarDays } from "lucide-react";
import ScheduleCard from "./schedule-card";
import { formatDayDate, formatDayTitle, getClassState, UpcomingDay } from "@/lib/schedule.utils";
import { ClassScheduleItem } from "@/types/schedule.types";



interface Props {
    day: UpcomingDay;
    classes: ClassScheduleItem[];
    now: Date;
}

export default function ScheduleDaySection({ day, classes, now }: Props) {
    return (
        <section className="space-y-3">
            {/* Day heading */}
            <div className="flex flex-wrap items-center gap-3">
                <div
                    className={`rounded-lg p-2 ${day.isToday ? "bg-[#075477] text-white" : "bg-cyan-50 text-cyan-700"
                        }`}
                >
                    <CalendarDays className="size-4" />
                </div>

                <div>
                    <h2 className="font-bold leading-tight text-slate-900">
                        {formatDayTitle(day)}
                    </h2>
                    <p className="text-xs text-slate-500">{formatDayDate(day.date)}</p>
                </div>

                <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                    {classes.length} class{classes.length === 1 ? "" : "es"}
                </span>
            </div>

            {/* Classes */}
            {classes.length > 0 ? (
                <div className="space-y-3">
                    {classes.map((item) => (
                        <ScheduleCard
                            key={item.id}
                            item={item}
                            state={day.isToday ? getClassState(item, now) : undefined}
                        />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-5 text-center text-sm text-slate-500">
                    No classes scheduled
                </p>
            )}
        </section>
    );
}