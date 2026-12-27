import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ITeacherAssignedCourse } from "@/types/teacher.types";
import { getSectionLabel } from "@/lib/assesment.utils";
import { formatLabel } from "@/lib/teacher-dashboard.utils";


interface Props {
    courses: ITeacherAssignedCourse[];
    isLoading: boolean;
}

const STATUS_STYLE: Record<string, string> = {
    IN_PROGRESS: "bg-amber-50 text-amber-700 hover:bg-amber-50",
    PLANNED: "bg-secondary text-primary hover:bg-secondary",
};

export function TeacherAssessmentQueue({ courses, isLoading }: Props) {
    const items = courses
        .flatMap((course) =>
            course.assessmentComponents
                .filter((a) => a.status === "PLANNED" || a.status === "IN_PROGRESS")
                .map((a) => ({ ...a, courseCode: course.course.courseCode, courseTitle: course.course.title, offeredCourseId: course.id })),
        )
        .sort((a, b) => Number(b.status === "IN_PROGRESS") - Number(a.status === "IN_PROGRESS"));

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg text-foreground">Assessment Queue</CardTitle>
                <p className="text-xs text-muted-foreground">Planned and in-progress assessments</p>
            </CardHeader>

            <CardContent className="space-y-4">
                {isLoading && <p className="text-sm text-muted-foreground">Loading assessments...</p>}

                {!isLoading && items.length === 0 && (
                    <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
                        No planned or in-progress assessments
                    </p>
                )}

                {items.map((task) => (
                    <div
                        key={`${task.offeredCourseId}-${task.name}`}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                    >
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-accent p-2.5 text-highlight"><FileText size={19} /></div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">{task.name}</p>
                                <p className="mt-1 text-xs text-muted-foreground">{task.courseCode} · {task.courseTitle}</p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    {Number(task.maxMarks)} marks · {getSectionLabel(task.type, task.section)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                            <Badge className={`border-0 ${STATUS_STYLE[task.status] ?? ""}`}>
                                {formatLabel(task.status)}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground/70">{formatLabel(task.type)}</span>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}