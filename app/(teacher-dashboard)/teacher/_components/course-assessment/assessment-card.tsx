"use client";

import { useRouter } from "next/navigation";
import {
    ArrowRight,
    BookOpen,
    ClipboardList,
    GraduationCap,
    FileText,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ITeacherAssessment } from "@/types/assesment.types";
import SectionBadge from "./section-badge";
import { formatStatus } from "@/lib/formatStatus";


interface AssessmentCardProps {
    assessment: ITeacherAssessment;
}

const getStatusStyles = (status: string) => {
    switch (status) {
        case "IN_PROGRESS":
            return "bg-secondary text-primary border-primary/30";

        case "COMPLETED":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";

        case "PENDING":
            return "bg-amber-50 text-amber-700 border-amber-200";

        default:
            return "bg-muted/50 text-foreground border-border";
    }
};

const getTypeStyles = (type: string) => {
    switch (type) {
        case "QUIZ":
            return "bg-purple-50 text-purple-700";

        case "ASSIGNMENT":
            return "bg-orange-50 text-orange-700";

        case "PRESENTATION":
            return "bg-secondary text-primary";

        case "VIVA":
            return "bg-pink-50 text-pink-700";

        case "CONTINUOUS_ASSESSMENT":
            return "bg-indigo-50 text-indigo-700";

        default:
            return "bg-muted text-foreground";
    }
};

export default function AssessmentCard({
    assessment,
}: AssessmentCardProps) {
    const router = useRouter();

    const isQuizOrAssignment =
        assessment.type === "QUIZ" ||
        assessment.type === "ASSIGNMENT";

    const handleClick = () => {
        if (isQuizOrAssignment) {
            // Add the specific Quiz/Assignment route here later.
            return;
        }

        router.push(
            `/teacher/dashboard/courses/assessment/${assessment.id}`,
        );
    };

    const course = assessment.offeredCourse?.course;
    const discipline = assessment.offeredCourse?.discipline;

    return (
        <Card
            className="gap-0 py-0 group transition-all duration-300 hover:border-primary/40 hover:shadow-md"
        >
            {/* Top accent */}
            <div className="h-1.5 bg-primary" />

            <CardContent className="space-y-5 p-5 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <ClipboardList className="size-5" />
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                        <Badge
                            className={`border-0 ${getTypeStyles(assessment.type)}`}
                        >
                            {formatStatus(assessment.type)}
                        </Badge>

                        <SectionBadge type={assessment.type} section={assessment.section} />

                        <Badge
                            variant="outline"
                            className={getStatusStyles(assessment.status)}
                        >
                            {formatStatus(assessment.status)}
                        </Badge>
                    </div>
                </div>

                {/* Assessment title */}
                <div>
                    <h3 className="line-clamp-2 text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                        {assessment.name}
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <BookOpen className="size-4 shrink-0" />
                        <span className="font-medium text-primary">
                            {course?.courseCode}
                        </span>
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {course?.title}
                    </p>
                </div>

                {/* Information */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-border bg-muted/50 p-3">
                        <p className="text-xs font-medium text-muted-foreground">
                            Maximum Marks
                        </p>

                        <p className="mt-1 text-xl font-bold text-foreground">
                            {assessment.maxMarks}
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/50 p-3">
                        <p className="text-xs font-medium text-muted-foreground">
                            Academic Year
                        </p>

                        <p className="mt-1 text-sm font-semibold text-foreground">
                            {assessment.offeredCourse?.academicYear}
                        </p>
                    </div>
                </div>

                {/* Academic details */}
                <div className="space-y-2 border-t border-border pt-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <GraduationCap className="size-4 shrink-0 text-highlight" />

                        <span className="line-clamp-1">
                            {discipline?.name}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <FileText className="size-4 shrink-0 text-primary" />

                        <span>
                            {assessment.offeredCourse?.academicTerm}
                        </span>
                    </div>
                </div>

                {/* Action */}
                <Button
                    type="button"
                    onClick={handleClick}
                    isDisabled={isQuizOrAssignment}
                    className="w-full"
                >
                    {isQuizOrAssignment
                        ? "Route coming soon"
                        : "View assessment"}

                    {!isQuizOrAssignment && (
                        <ArrowRight className="transition-transform group-hover:translate-x-1" />
                    )}
                </Button>
            </CardContent>
        </Card>
    );
}