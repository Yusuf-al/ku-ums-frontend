import { ClipboardList } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PendingAssessment } from "@/lib/student-dashboard.utils";
import { formatStatus } from "@/lib/assesment.utils";


interface AssessmentsCardProps {
    assessments: PendingAssessment[];
    isLoading: boolean;
}

const MAX_ITEMS = 5;

export default function AssessmentsCard({ assessments, isLoading }: AssessmentsCardProps) {
    const visible = assessments.slice(0, MAX_ITEMS);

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
                                <p className="text-sm font-semibold text-[#17364D]">{item.name}</p>
                                <p className="mt-1 text-xs text-slate-500">
                                    {item.courseCode} · {item.courseTitle}
                                </p>
                                <p className="mt-2 text-xs text-slate-500">
                                    {item.maxMarks} marks · {item.weightPercentage}% weight
                                </p>
                            </div>
                        </div>

                        <Badge className="w-fit border-0 bg-[#E5F7FD] text-[#007FAE] hover:bg-[#E5F7FD]">
                            {formatStatus(item.status)}
                        </Badge>
                    </div>
                ))}

                {assessments.length > MAX_ITEMS && (
                    <p className="text-center text-xs text-slate-400">
                        +{assessments.length - MAX_ITEMS} more
                    </p>
                )}
            </CardContent>
        </Card>
    );
}