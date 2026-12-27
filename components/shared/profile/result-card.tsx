"use client";

import { useState } from "react";
import { Award, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { formatStatus } from "@/lib/formatStatus";
import { downloadResultCard } from "@/lib/resultCard.pdf";
import type { IResultCardCourse, IStudentFullProfile } from "@/types/profile.types";
import SectionCard from "./section-card";

const twoDigits = (value: number | null) => (value === null ? "—" : value.toFixed(2));

function CourseTable({
    courses,
    caption,
}: {
    courses: (IResultCardCourse & { termName?: string })[];
    caption: string;
}) {
    const withTerm = courses.some((course) => course.termName);

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
                <caption className="sr-only">{caption}</caption>
                <thead>
                    <tr className="bg-muted/50 text-left text-xs text-muted-foreground">
                        <th scope="col" className="w-28 px-4 py-2 font-medium">Code</th>
                        <th scope="col" className="px-4 py-2 font-medium">Course</th>
                        {withTerm && <th scope="col" className="px-4 py-2 font-medium">Term</th>}
                        <th scope="col" className="w-20 px-4 py-2 text-center font-medium">Credits</th>
                        <th scope="col" className="w-20 px-4 py-2 text-center font-medium">Grade</th>
                        <th scope="col" className="w-28 px-4 py-2 text-center font-medium">Grade point</th>
                    </tr>
                </thead>
                <tbody>
                    {courses.map((course) => (
                        <tr key={course.id} className="border-t border-border tabular-nums">
                            <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">{course.courseCode}</td>
                            <td className="px-4 py-2.5 text-foreground">{course.title}</td>
                            {withTerm && <td className="px-4 py-2.5 text-muted-foreground">{course.termName}</td>}
                            <td className="px-4 py-2.5 text-center">{course.credits}</td>
                            <td
                                className={`px-4 py-2.5 text-center font-semibold ${course.creditsEarned > 0 ? "text-primary" : "text-destructive"}`}
                            >
                                {course.letterGrade ?? "—"}
                            </td>
                            <td className="px-4 py-2.5 text-center">{twoDigits(course.gradePoint)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** Published results of one student, on screen and as a PDF */
export default function ResultCard({ student }: { student: IStudentFullProfile }) {
    const { resultCard, completedCourses, completedCredits } = student;
    const [view, setView] = useState<"terms" | "completed">("terms");
    const [isDownloading, setIsDownloading] = useState(false);

    const hasResults = resultCard.terms.length > 0;

    const handleDownload = async () => {
        setIsDownloading(true);
        try {
            await downloadResultCard(student);
        } catch {
            toast.error("The PDF could not be created. Please try again.");
        }
        setIsDownloading(false);
    };

    const stats = [
        { label: "CGPA", value: twoDigits(resultCard.cumulativeGpa) },
        { label: "Completed credits", value: completedCredits },
        { label: "Completed courses", value: completedCourses.length },
        {
            label: "Academic standing",
            value: resultCard.academicStanding ? formatStatus(resultCard.academicStanding) : "—",
        },
    ];

    return (
        <SectionCard
            icon={Award}
            title="Result Card"
            description="Published results only"
            action={
                hasResults && (
                    <Button isDisabled={isDownloading} onClick={() => void handleDownload()}>
                        {isDownloading ? <Loader2 className="animate-spin" /> : <Download />}
                        Download PDF
                    </Button>
                )
            }
        >
            {!hasResults ? (
                <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                    No results have been published yet.
                </p>
            ) : (
                <div className="space-y-5">
                    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {stats.map((stat) => (
                            <div key={stat.label} className="rounded-lg bg-muted/50 p-3.5">
                                <dt className="text-xs font-medium text-muted-foreground">{stat.label}</dt>
                                <dd className="mt-1.5 text-xl font-bold tabular-nums text-foreground">{stat.value}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="flex flex-wrap" role="group" aria-label="Show results">
                        {(["terms", "completed"] as const).map((value) => (
                            <Button
                                key={value}
                                size="sm"
                                variant={view === value ? "secondary" : "ghost"}
                                aria-pressed={view === value}
                                onClick={() => setView(value)}
                            >
                                {value === "terms" ? "By term" : "Completed courses"}
                            </Button>
                        ))}
                    </div>

                    {view === "completed" ? (
                        <div className="overflow-hidden rounded-xl border border-border">
                            <CourseTable courses={completedCourses} caption="Completed courses" />
                        </div>
                    ) : (
                        // The latest term is what people look for first
                        [...resultCard.terms].reverse().map(({ term, courses, ...summary }) => (
                            <div key={term.id} className="overflow-hidden rounded-xl border border-border">
                                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-secondary px-4 py-3 text-sm text-secondary-foreground">
                                    <h3 className="font-semibold">
                                        {term.name}
                                        <span className="ml-2 font-normal">{term.academicSession}</span>
                                    </h3>
                                    <p className="flex flex-wrap gap-x-5 tabular-nums">
                                        <span>
                                            Credits <strong>{summary.creditsEarned}</strong> of {summary.creditsAttempted}
                                        </span>
                                        <span>
                                            GPA <strong>{twoDigits(summary.termGpa)}</strong>
                                        </span>
                                        <span>
                                            CGPA <strong>{twoDigits(summary.cumulativeGpa)}</strong>
                                        </span>
                                    </p>
                                </div>
                                <CourseTable courses={courses} caption={`Results of ${term.name}`} />
                            </div>
                        ))
                    )}
                </div>
            )}
        </SectionCard>
    );
}
