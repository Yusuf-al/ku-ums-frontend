import type { LucideIcon } from "lucide-react";
import { CalendarDays, GraduationCap, Layers } from "lucide-react";

import { Badge } from "@/components/ui/badge";

interface CourseHeroProps {
    courseCode: string;
    title: string;
    /** Raw status, e.g. "IN_PROGRESS" */
    status: string;
    /** Same object you already compute, e.g. { badge: "...", dot: "bg-emerald-500" } */
    statusStyle: { badge: string; dot: string };
    isCompulsory: boolean;
    credit: string | number;
    academicYear: string;
    academicTerm: string;
    termYear: string | number;
    academicSession: string;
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
                <p className="break-words text-base font-extrabold leading-tight">{value}</p>
                <p className="mt-1 text-xs font-medium text-white/80">{label}</p>
            </div>
        </div>
    );
}

export default function CourseHero({
    courseCode,
    title,
    status,
    statusStyle,
    isCompulsory,
    credit,
    academicYear,
    academicTerm,
    termYear,
    academicSession,
}: CourseHeroProps) {
    return (
        <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#075477] via-[#0088C2] to-[#00AEEF] p-3 text-white shadow-sm sm:p-5">
            <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.08]" />

            <div className="relative space-y-6">
                <div>
                    <p className="font-mono text-sm font-semibold tracking-wide text-white/85">
                        {courseCode}
                    </p>

                    <h1 className="mt-1 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
                        {title}
                    </h1>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={`rounded-full bg-white ${statusStyle.badge} px-2 py-1`}>
                            <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                            {status.replaceAll("_", " ")}
                        </Badge>

                        <Badge
                            variant="outline"
                            className="rounded-full border-white/40 bg-white/10 text-white px-2 py-1"
                        >
                            {isCompulsory ? "Compulsory" : "Optional"}
                        </Badge>
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <HeroStat icon={GraduationCap} label="Credit" value={`${credit} credits`} />
                    <HeroStat icon={Layers} label="Academic year" value={academicYear} />
                    <HeroStat icon={CalendarDays} label="Term" value={`${academicTerm} · ${termYear}`} />
                    <HeroStat icon={CalendarDays} label="Academic session" value={academicSession} />
                </div>
            </div>
        </section>
    );
}