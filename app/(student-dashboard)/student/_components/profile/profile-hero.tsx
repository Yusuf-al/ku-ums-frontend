import { Badge } from "@/components/ui/badge";
import { Avatar } from "./avatar";
import { Building2, CalendarCheck2, CalendarDays, CalendarRange, GraduationCap, IdCard } from "lucide-react";
import InfoTile from "./info-tile";
import { getAdmissionYear } from "@/lib/assesment.utils";

export type StudentProfile = {
    studentId: string;
    admissionSession: string;
    admissionDate: string;
    status: string;
    user: { name: string; email?: string; profileImage?: string | null };
    discipline: { name: string; code?: string };
};

const schedule = [
    { time: "09:00 AM", end: "10:30 AM", code: "CSE 3201", title: "Software Engineering", room: "Academic Building A · 302", color: "#00AEEF" },
    { time: "11:00 AM", end: "12:30 PM", code: "CSE 3203", title: "Database Management Systems", room: "Academic Building B · 204", color: "#F58220" },
    { time: "02:00 PM", end: "03:30 PM", code: "CSE 3205", title: "Computer Networks Lab", room: "Computer Lab · 01", color: "#159D78" },
];

export default function ProfileHero({ profile }: { profile: StudentProfile }) {
    const isActive = profile.status?.toUpperCase() === "ACTIVE";
    return (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#006D9E] via-[#00AEEF] to-[#32B9E9] p-6 text-white shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.08]" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full border-[28px] border-white/[0.06]" />

            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
                {/* Identity */}
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left lg:max-w-md">
                    <Avatar name={profile.user.name} src={profile.user.profileImage} />
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                            <Badge className="border border-white/20 bg-white/15 text-white px-2 rounded-xl hover:bg-white/15">
                                <GraduationCap size={13} className="mr-1" /> Student Workspace
                            </Badge>
                            <Badge className={`border-0 ${isActive ? "bg-emerald-400/90 px-2 rounded-xl text-emerald-950" : "bg-amber-300 text-amber-950"} hover:opacity-90`}>
                                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current" />
                                {profile.status ? profile.status.charAt(0) + profile.status.slice(1).toLowerCase() : "Unknown"}
                            </Badge>
                        </div>
                        <p className="mt-3 text-sm text-white/80">Welcome back,</p>
                        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{profile.user.name}</h1>
                        <p className="mt-2 max-w-sm text-xs leading-5 text-white/80">
                            Track your courses, attendance, assignments and academic progress from one place.
                        </p>
                    </div>
                </div>

                {/* Details */}
                <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoTile icon={Building2} label="Discipline" value={profile.discipline.name} sub={profile.discipline.code ? `Code ${profile.discipline.code}` : undefined} />
                    <InfoTile icon={IdCard} label="Student ID" value={profile.studentId} />
                    <InfoTile icon={CalendarRange} label="Admission Session" value={profile.admissionSession} />
                    <InfoTile icon={CalendarCheck2} label="Admission Year" value={getAdmissionYear(profile.admissionDate)} />
                </div>

                {/* Today's classes */}
                <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm lg:min-w-[170px] lg:flex-col lg:items-start">
                    <div className="rounded-xl bg-white/15 p-3"><CalendarDays size={24} /></div>
                    <div>
                        <p className="text-xs text-white/75">Today&apos;s classes</p>
                        <p className="mt-1 text-2xl font-bold">{String(schedule.length).padStart(2, "0")}</p>
                        <p className="text-xs text-white/75">Scheduled sessions</p>
                    </div>
                </div>
            </div>
        </section>
    );
}