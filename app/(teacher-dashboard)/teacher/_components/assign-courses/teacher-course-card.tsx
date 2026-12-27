
import { BookOpen, GraduationCap, Users, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ITeacherAssignedCourse } from "@/types/teacher.types";
import { formatStatus } from "@/lib/formatStatus";

interface TeacherCourseCardProps {
    course: ITeacherAssignedCourse;
}

export default function TeacherCourseCard({
    course,
}: TeacherCourseCardProps) {
    return (
        <div className="group rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
            {/* Course Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BookOpen className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-primary">
                            {course.course.courseCode}
                        </p>

                        <h3 className="mt-1 line-clamp-2 font-semibold">
                            {course.course.title}
                        </h3>
                    </div>
                </div>

                <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium">
                    {course.course.credit} Credits
                </span>
            </div>

            {/* Course Details */}
            <div className="mt-5 space-y-3 border-t pt-4">
                {/* Discipline */}
                <div className="flex items-start gap-3">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                    <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">
                            Discipline
                        </p>

                        <p className="text-sm font-medium">
                            {course.discipline.name}
                        </p>

                        <p className="text-xs text-muted-foreground">
                            Code: {course.discipline.code}
                        </p>
                    </div>
                </div>

                {/* Academic Term */}
                <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                    <div>
                        <p className="text-xs text-muted-foreground">
                            Academic Term
                        </p>

                        <p className="text-sm font-medium">
                            {course.term.name} - {course.term.year}
                        </p>

                        <p className="text-xs text-muted-foreground">
                            Session: {course.term.academicSession}
                        </p>
                    </div>
                </div>

                {/* Enrolled Students */}
                <div className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-muted-foreground" />

                    <div>
                        <p className="text-xs text-muted-foreground">
                            Enrolled Students
                        </p>

                        <p className="text-sm font-medium">
                            {course.enrolledStudentsCount} Students
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-5 flex items-center justify-between border-t pt-4">
                <div className="flex flex-wrap items-center gap-2">
                    <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${course.status === "IN_PROGRESS"
                            ? "bg-green-100 text-green-700"
                            : course.status === "COMPLETED"
                                ? "bg-secondary text-primary"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                    >
                        {formatStatus(course.status)}
                    </span>

                    {course.isCompulsory && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                            Compulsory
                        </span>
                    )}
                </div>

                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    isDisabled
                >
                    View
                </Button>
            </div>
        </div>
    );
}
