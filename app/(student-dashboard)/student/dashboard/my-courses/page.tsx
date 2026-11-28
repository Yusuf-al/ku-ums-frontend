"use client";

import { BookOpen } from "lucide-react";

import { useStudentRegisterCourses } from "@/hooks/use-student";
import { IRegisteredCourse } from "@/types/course.types";
import RegisteredCoursesSummary from "../../_components/registered_courses/registered-courses-summary";
import RegisteredCourseCard from "../../_components/registered_courses/registered-course-card";



function PageSkeleton() {
    return (
        <div className="animate-pulse space-y-6">
            <div className="h-44 rounded-2xl bg-slate-200" />
            <div className="grid gap-5 md:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-72 rounded-2xl bg-slate-100" />
                ))}
            </div>
        </div>
    );
}

function MessageCard({
    title,
    description,
    tone = "neutral",
}: {
    title: string;
    description: string;
    tone?: "neutral" | "error";
}) {
    return (
        <div
            className={`flex flex-col items-center rounded-2xl border border-dashed px-6 py-14 text-center ${tone === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-slate-300 bg-slate-50/60 text-slate-700"
                }`}
        >
            <BookOpen className="mb-3 size-9 opacity-60" />
            <p className="text-sm font-semibold">{title}</p>
            <p className="mt-1 max-w-md text-xs opacity-80">{description}</p>
        </div>
    );
}

export default function MyCoursesPage() {
    const { data, isPending, isError } = useStudentRegisterCourses();

    if (isPending) return <PageSkeleton />;

    if (isError) {
        return (
            <MessageCard
                tone="error"
                title="Could not load your courses"
                description="Please refresh the page or try again later."
            />
        );
    }

    // The API may return a message instead of a list when nothing exists.
    const registeredCourses: IRegisteredCourse[] = Array.isArray(data?.data)
        ? data.data
        : [];

    if (registeredCourses.length === 0) {
        return (
            <MessageCard
                title="No registered courses yet"
                description="Once you complete your term registration, your courses and their instructors will appear here."
            />
        );
    }

    const totalCredits = registeredCourses.reduce(
        (sum, item) => sum + (Number(item.course.credit) || 0),
        0
    );

    // All courses belong to one registration, so the first one describes it.
    const [first] = registeredCourses;

    return (
        <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4 sm:py-6">
            <RegisteredCoursesSummary
                totalCourses={registeredCourses.length}
                totalCredits={totalCredits}
                academicSession={first.term.academicSession}
                yearAndTerm={`${first.academicYear} · ${first.academicTerm}`}
            />

            <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                {registeredCourses.map((item) => (
                    <RegisteredCourseCard key={item.course.id} item={item} />
                ))}
            </div>
        </div>
    );
}