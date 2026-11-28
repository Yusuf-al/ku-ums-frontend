import { BookOpen, CalendarRange, Layers } from "lucide-react";

interface RegisteredCoursesSummaryProps {
    totalCourses: number;
    totalCredits: number;
    academicSession?: string;
    yearAndTerm?: string;
}

function Stat({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ElementType;
    label: string;
    value: string | number;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="rounded-lg bg-white/15 p-2">
                <Icon size={18} />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                    {label}
                </p>
                <p className="break-words text-lg font-extrabold leading-tight">{value}</p>
            </div>
        </div>
    );
}

export default function RegisteredCoursesSummary({
    totalCourses,
    totalCredits,
    academicSession,
    yearAndTerm,
}: RegisteredCoursesSummaryProps) {
    return (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#075477] via-[#0088C2] to-[#00AEEF] p-6 text-white shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[38px] border-white/[0.08]" />

            <div className="relative space-y-6">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                        My Registered Courses
                    </h1>
                    <p className="mt-1 text-sm text-white/85">
                        Your current term registration and the instructors for each course.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Stat icon={BookOpen} label="Courses" value={totalCourses} />
                    <Stat icon={Layers} label="Total credits" value={totalCredits} />
                    {academicSession && (
                        <Stat icon={CalendarRange} label="Session" value={academicSession} />
                    )}
                    {yearAndTerm && (
                        <Stat icon={CalendarRange} label="Year / Term" value={yearAndTerm} />
                    )}
                </div>
            </div>
        </section>
    );
}