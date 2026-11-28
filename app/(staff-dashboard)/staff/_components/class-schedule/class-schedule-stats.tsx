import {
    CalendarDays,
    CheckCircle2,
    Clock,
    DoorOpen,
} from "lucide-react";

interface ClassScheduleStatsProps {
    total: number;
    active: number;
    inactive: number;
    classrooms: number;
}

export function ClassScheduleStats({
    total,
    active,
    inactive,
    classrooms,
}: ClassScheduleStatsProps) {
    const stats = [
        {
            title: "Total Schedules",
            value: total,
            icon: CalendarDays,
            description: "All scheduled classes",
            color: "text-[#00aeef]",
            bg: "bg-[#00aeef]/10",
        },
        {
            title: "Active Schedules",
            value: active,
            icon: CheckCircle2,
            description: "Currently active",
            color: "text-emerald-600",
            bg: "bg-emerald-50",
        },
        {
            title: "Inactive Schedules",
            value: inactive,
            icon: Clock,
            description: "Currently inactive",
            color: "text-orange-600",
            bg: "bg-orange-50",
        },
        {
            title: "Classrooms Used",
            value: classrooms,
            icon: DoorOpen,
            description: "Unique classrooms",
            color: "text-violet-600",
            bg: "bg-violet-50",
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.title}
                        className="rounded-xl border bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    {stat.title}
                                </p>

                                <h3 className="mt-2 text-3xl font-bold text-slate-900">
                                    {stat.value}
                                </h3>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {stat.description}
                                </p>
                            </div>

                            <div className={`rounded-lg p-3 ${stat.bg}`}>
                                <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}