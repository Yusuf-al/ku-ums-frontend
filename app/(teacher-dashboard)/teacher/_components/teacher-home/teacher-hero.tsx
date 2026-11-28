import { CalendarDays, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TeacherProfile } from "@/components/shared/teacherProfile/teacher-profile.types";
import { formatDesignation } from "@/lib/formatDesignation";

interface Props {
    profile?: TeacherProfile;
    isPending: boolean;
    isError: boolean;
    todayClassCount: number;
}

export function TeacherHero({ profile, isPending, isError, todayClassCount }: Props) {
    const infoChips = [
        profile?.discipline?.name,
        profile?.employeeOId && `Employee ID: ${profile.employeeOId}`,
        formatDesignation(profile?.designation),
    ].filter(Boolean) as string[];

    return (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#006D9E] via-[#00AEEF] to-[#32B9E9] p-6 text-white shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.09]" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-2xl">
                    <Badge className="border border-white/20 bg-white/15 text-white hover:bg-white/15">
                        <GraduationCap size={13} className="mr-1" /> Faculty Workspace
                    </Badge>
                    <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                        {isPending ? "Welcome..." : `Welcome, ${profile?.user?.name ?? "Teacher"}!`}
                    </h1>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">
                        Welcome to your teaching dashboard. Manage courses, record attendance, review assessments, and monitor student progress from one place.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2 text-xs">
                        {isError && <span className="rounded-lg bg-white/10 px-3 py-2">Could not load profile</span>}
                        {infoChips.map((label) => (
                            <span key={label} className="rounded-lg border border-white/20 bg-white/10 px-3 py-2">
                                {label}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:min-w-[190px]">
                    <div className="rounded-xl bg-white/15 p-3"><CalendarDays size={25} /></div>
                    <div>
                        <p className="text-xs text-white/75">Today&apos;s classes</p>
                        <p className="mt-1 text-2xl font-bold">{String(todayClassCount).padStart(2, "0")}</p>
                        <p className="text-xs text-white/75">Scheduled sessions</p>
                    </div>
                </div>
            </div>
        </section>
    );
}