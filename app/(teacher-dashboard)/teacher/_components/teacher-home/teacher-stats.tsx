import { BookOpen, CalendarDays, FileCheck, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ITeacherAssignedCourse } from "@/types/teacher.types";

interface Props {
    courses: ITeacherAssignedCourse[];
    weekClassCount: number;
    isLoading: boolean;
}

function StatCard({
    title, value, detail, icon: Icon, color, tint,
}: {
    title: string; value: string; detail: string;
    icon: React.ElementType; color: string; tint: string;
}) {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-sm text-slate-500">{title}</p>
                        <p className="mt-3 text-3xl font-bold tracking-tight text-[#17364D]">{value}</p>
                    </div>
                    <div className="rounded-xl p-3" style={{ backgroundColor: tint, color }}>
                        <Icon size={22} />
                    </div>
                </div>
                <p className="mt-4 text-xs text-slate-500">{detail}</p>
            </CardContent>
        </Card>
    );
}

export function TeacherStats({ courses, weekClassCount, isLoading }: Props) {
    const pad = (n: number) => (isLoading ? "—" : String(n).padStart(2, "0"));

    const totalStudents = courses.reduce((sum, c) => sum + (c.enrolledStudentsCount ?? 0), 0);
    const openAssessments = courses.reduce(
        (sum, c) =>
            sum +
            c.assessmentComponents.filter((a) => a.status === "PLANNED" || a.status === "IN_PROGRESS").length,
        0,
    );

    const stats = [
        { title: "Assigned Courses", value: pad(courses.length), detail: "Current academic term", icon: BookOpen, color: "#00AEEF", tint: "#E5F7FD" },
        { title: "Total Students", value: pad(totalStudents), detail: "Across all your courses", icon: Users, color: "#F58220", tint: "#FFF0E2" },
        { title: "Classes This Week", value: pad(weekClassCount), detail: "Scheduled sessions", icon: CalendarDays, color: "#159D78", tint: "#E4F7EF" },
        { title: "Open Assessments", value: pad(openAssessments), detail: "Planned or in progress", icon: FileCheck, color: "#7C6CE0", tint: "#F0EDFF" },
    ];

    return (
        <section>
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#17364D]">Teaching Overview</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => <StatCard key={item.title} {...item} />)}
            </div>
        </section>
    );
}