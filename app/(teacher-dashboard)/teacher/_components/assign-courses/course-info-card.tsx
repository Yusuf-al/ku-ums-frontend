import { CalendarDays, GraduationCap, Layers, Building2, LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cleanDisciplineName, DEFAULT_STATUS_STYLE, formatStatus, STATUS_STYLES } from "@/lib/assesment.utils";
import { AssignedCourseData } from "@/types/assesment.types";




interface Props {
    course: AssignedCourseData;
}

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
                {/* Wraps instead of truncating, so long discipline names stay fully visible. */}
                <p className="break-words text-base font-extrabold leading-tight">{value}</p>
                <p className="mt-1 text-xs font-medium text-white/80">{label}</p>
            </div>
        </div>
    );
}

export default function CourseInfoCard({ course }: Props) {
    const statusStyle =
        STATUS_STYLES[course.status?.toUpperCase()] ?? DEFAULT_STATUS_STYLE;

    return (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#075477] via-[#0088C2] to-[#00AEEF] p-6 text-white shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.08]" />

            <div className="relative space-y-6">
                <div>
                    <p className="font-mono text-sm font-semibold tracking-wide text-white/85">
                        {course.course.courseCode}
                    </p>

                    <h2 className="mt-1 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
                        {course.course.title}
                    </h2>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={`rounded-full px-2 py-1 bg-white ${statusStyle.badge}`}>
                            <span className={`mr-1.5 h-1.5 w-1.5 rounded-full  ${statusStyle.dot}`} />
                            {formatStatus(course.status)}
                        </Badge>

                        <Badge
                            variant="outline"
                            className="rounded-full px-2 py-1 border-white/40 bg-white/15 text-white"
                        >
                            {course.isCompulsory ? "Compulsory" : "Optional"}
                        </Badge>
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <HeroStat icon={GraduationCap} label="Credit" value={`${course.course.credit} credits`} />
                    <HeroStat icon={Layers} label="Academic year" value={course.academicYear} />
                    <HeroStat
                        icon={CalendarDays}
                        label="Term"
                        value={`${course.academicTerm} · ${course.term.year}`}
                    />
                    <HeroStat
                        icon={CalendarDays}
                        label="Academic session"
                        value={course.term.academicSession}
                    />
                    <HeroStat
                        icon={Building2}
                        label="Discipline"
                        value={`${cleanDisciplineName(course.discipline.name)} (${course.discipline.code})`}
                    />
                </div>
            </div>
        </section>
    );
}

function InfoItem({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">{icon}</div>

            <div className="min-w-0">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value}
                </p>
            </div>
        </div>
    );
}