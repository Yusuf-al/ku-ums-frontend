import { ClipboardList } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatStatus, getSectionLabel } from "@/lib/assesment.utils";
import { IStudentAssessment } from "@/types/assesment.types";

interface AssessmentsCardProps {
    assessments: IStudentAssessment[];
    isLoading: boolean;
}

const MAX_ITEMS = 5;


const HIDDEN_TYPES = new Set(["ATTENDANCE", "MIDTERM", "FINAL_EXAM"]);


const isShown = (item: IStudentAssessment) =>
    item.status !== "COMPLETED" && !(item.type && HIDDEN_TYPES.has(item.type));


const formatType = (type?: string | null) =>
    (type ?? "")
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

export default function AssessmentsCard({ assessments, isLoading }: AssessmentsCardProps) {
    // Filter first so the list, the empty state and the "+N more" count all agree.
    const filtered = assessments.filter(isShown);
    const visible = filtered.slice(0, MAX_ITEMS);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg text-foreground">Assessments</CardTitle>
                <p className="text-xs text-muted-foreground">Planned and in-progress assessments</p>
            </CardHeader>

            <CardContent className="space-y-3">
                {isLoading && <div className="h-16 animate-pulse rounded-xl bg-muted" />}

                {!isLoading && visible.length === 0 && (
                    <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        No planned or in-progress assessments.
                    </p>
                )}

                {visible.map((item) => (
                    <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                    >
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-accent p-2.5 text-highlight">
                                <ClipboardList size={19} />
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                                    {item.type && (
                                        <span className="rounded-lg bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                            {formatType(item.type)}
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {item.offeredCourse.course.courseCode} · {item.offeredCourse.course.title}
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                    {item.maxMarks} marks · {getSectionLabel(item.type, item.section)}
                                </p>
                            </div>
                        </div>

                        <Badge className="w-fit border-0 bg-secondary text-primary hover:bg-secondary">
                            {formatStatus(item.status)}
                        </Badge>
                    </div>
                ))}

                {filtered.length > MAX_ITEMS && (
                    <p className="text-center text-xs text-muted-foreground/70">
                        +{filtered.length - MAX_ITEMS} more
                    </p>
                )}
            </CardContent>
        </Card>
    );
}