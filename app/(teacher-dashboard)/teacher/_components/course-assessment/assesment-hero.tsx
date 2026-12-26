import type { LucideIcon } from "lucide-react";
import { Award, CheckCircle2, ClipboardList, Layers, Pencil, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";

interface AssessmentHeroProps {
    courseCode: string;
    courseTitle: string;
    name: string;
    statusLabel: string;
    statusStyle: { badge: string; dot: string };
    isRequired: boolean;
    typeLabel: string;
    maxMarks: number;
    sectionLabel: string;
    studentCount: number;
    marksEntered: number;
    onEdit: () => void;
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
                <p className="truncate text-lg font-extrabold leading-none">{value}</p>
                <p className="mt-1 truncate text-xs font-medium text-white/80">{label}</p>
            </div>
        </div>
    );
}

export default function AssessmentHero({
    courseCode,
    courseTitle,
    name,
    statusLabel,
    statusStyle,
    isRequired,
    typeLabel,
    maxMarks,
    sectionLabel,
    studentCount,
    marksEntered,
    onEdit,
}: AssessmentHeroProps) {
    return (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#075477] via-[#0088C2] to-[#00AEEF] p-6 text-white shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.08]" />

            <div className="relative space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                        <p className="font-mono text-sm font-semibold tracking-wide text-white/85">
                            {courseCode} · {courseTitle}
                        </p>

                        <h1 className="mt-1 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
                            {name}
                        </h1>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className={`rounded-full px-2 py-1 bg-white ${statusStyle.badge}`}>
                                <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                                {statusLabel}
                            </Badge>

                            <Badge
                                variant="outline"
                                className="rounded-full px-2 py-1 border-white/40 bg-white/15 text-white"
                            >
                                {isRequired ? "Required" : "Optional"}
                            </Badge>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onEdit}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/25"
                    >
                        <Pencil className="size-4" />
                        Update assessment
                    </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <HeroStat icon={ClipboardList} label="Type" value={typeLabel} />
                    <HeroStat icon={Award} label="Max marks" value={String(maxMarks)} />
                    <HeroStat icon={Layers} label="Section" value={sectionLabel} />
                    <HeroStat icon={Users} label="Students" value={String(studentCount)} />
                    <HeroStat
                        icon={CheckCircle2}
                        label="Marks entered"
                        value={`${marksEntered} / ${studentCount}`}
                    />
                </div>
            </div>
        </section>
    );
}