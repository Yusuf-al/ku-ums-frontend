import { CalendarDays } from "lucide-react";
import ScheduleCard from "./schedule-card";
import { formatDayDate, formatDayTitle, getClassState, UpcomingDay } from "@/lib/schedule.utils";
import { canChangeClass, takesPlace, toDateKey, type DatedClass } from "@/lib/class-changes";
import { ClassScheduleItem } from "@/types/schedule.types";



interface Props {
    day: UpcomingDay;
    classes: DatedClass<ClassScheduleItem>[];
    now: Date;
    onChangeClass?: (classScheduleId: string, date: string) => void;
}

export default function ScheduleDaySection({ day, classes, now, onChangeClass }: Props) {
    const dateKey = toDateKey(day.date);
    const heldCount = classes.filter(takesPlace).length;

    return (
        <section className="space-y-3">
            {/* Day heading */}
            <div className="flex flex-wrap items-center gap-3">
                <div
                    className={`rounded-lg p-2 ${day.isToday ? "bg-primary text-white" : "bg-secondary text-primary"
                        }`}
                >
                    <CalendarDays className="size-4" />
                </div>

                <div>
                    <h2 className="font-bold leading-tight text-foreground">
                        {formatDayTitle(day)}
                    </h2>
                    <p className="text-xs text-muted-foreground">{formatDayDate(day.date)}</p>
                </div>

                <span className="ml-auto rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                    {heldCount} class{heldCount === 1 ? "" : "es"}
                </span>
            </div>

            {/* Classes */}
            {classes.length > 0 ? (
                <div className="space-y-3">
                    {classes.map((item) => (
                        <ScheduleCard
                            key={`${item.id}-${item.notice ?? ""}`}
                            item={item}
                            state={day.isToday ? getClassState(item, now) : undefined}
                            onChange={
                                onChangeClass && canChangeClass(item, dateKey, now)
                                    ? () => onChangeClass(item.id, item.change?.date ?? dateKey)
                                    : undefined
                            }
                        />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-dashed border-border bg-card px-4 py-5 text-center text-sm text-muted-foreground">
                    No classes scheduled
                </p>
            )}
        </section>
    );
}