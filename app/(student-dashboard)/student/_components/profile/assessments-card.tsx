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
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg text-[#17364D]">Assessments</CardTitle>
                <p className="text-xs text-slate-500">Planned and in-progress assessments</p>
            </CardHeader>

            <CardContent className="space-y-3">
                {isLoading && <div className="h-16 animate-pulse rounded-xl bg-slate-100" />}

                {!isLoading && visible.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                        No planned or in-progress assessments.
                    </p>
                )}

                {visible.map((item) => (
                    <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                    >
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-[#FFF0E2] p-2.5 text-[#F58220]">
                                <ClipboardList size={19} />
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold text-[#17364D]">{item.name}</p>
                                    {item.type && (
                                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                                            {formatType(item.type)}
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1 text-xs text-slate-500">
                                    {item.offeredCourse.course.courseCode} · {item.offeredCourse.course.title}
                                </p>
                                <p className="mt-2 text-xs text-slate-500">
                                    {item.maxMarks} marks · {getSectionLabel(item.type, item.section)}
                                </p>
                            </div>
                        </div>

                        <Badge className="w-fit border-0 bg-[#E5F7FD] text-[#007FAE] hover:bg-[#E5F7FD]">
                            {formatStatus(item.status)}
                        </Badge>
                    </div>
                ))}

                {filtered.length > MAX_ITEMS && (
                    <p className="text-center text-xs text-slate-400">
                        +{filtered.length - MAX_ITEMS} more
                    </p>
                )}
            </CardContent>
        </Card>
    );
}