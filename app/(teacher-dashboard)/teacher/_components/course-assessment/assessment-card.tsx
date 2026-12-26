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


interface AssessmentCardProps {
    assessment: ITeacherAssessment;
}

const getStatusStyles = (status: string) => {
    switch (status) {
        case "IN_PROGRESS":
            return "bg-blue-50 text-blue-700 border-blue-200";

        case "COMPLETED":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";

        case "PENDING":
            return "bg-amber-50 text-amber-700 border-amber-200";

        default:
            return "bg-slate-50 text-slate-700 border-slate-200";
    }
};

const getTypeStyles = (type: string) => {
    switch (type) {
        case "QUIZ":
            return "bg-purple-50 text-purple-700";

        case "ASSIGNMENT":
            return "bg-orange-50 text-orange-700";

        case "PRESENTATION":
            return "bg-cyan-50 text-cyan-700";

        case "VIVA":
            return "bg-pink-50 text-pink-700";

        case "CONTINUOUS_ASSESSMENT":
            return "bg-indigo-50 text-indigo-700";

        default:
            return "bg-slate-100 text-slate-700";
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
            className="group overflow-hidden border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#00AEEF]/40 hover:shadow-lg"
        >
            {/* Top accent */}
            <div className="h-1.5 bg-gradient-to-r from-[#00AEEF] to-[#F58220]" />

            <CardContent className="space-y-5 p-5 sm:p-6">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#00AEEF]/10 text-[#00AEEF]">
                        <ClipboardList className="size-5" />
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                        <Badge
                            className={`border-0 ${getTypeStyles(assessment.type)}`}
                        >
                            {assessment.type.replaceAll("_", " ")}
                        </Badge>

                        <SectionBadge type={assessment.type} section={assessment.section} />

                        <Badge
                            variant="outline"
                            className={getStatusStyles(assessment.status)}
                        >
                            {assessment.status.replaceAll("_", " ")}
                        </Badge>
                    </div>
                </div>

                {/* Assessment title */}
                <div>
                    <h3 className="line-clamp-2 text-lg font-semibold text-slate-800 transition-colors group-hover:text-[#00AEEF]">
                        {assessment.name}
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                        <BookOpen className="size-4 shrink-0" />
                        <span className="font-medium text-[#00AEEF]">
                            {course?.courseCode}
                        </span>
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {course?.title}
                    </p>
                </div>

                {/* Information */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium text-slate-500">
                            Maximum Marks
                        </p>

                        <p className="mt-1 text-xl font-bold text-slate-800">
                            {assessment.maxMarks}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <p className="text-xs font-medium text-slate-500">
                            Academic Year
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                            {assessment.offeredCourse?.academicYear}
                        </p>
                    </div>
                </div>

                {/* Academic details */}
                <div className="space-y-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <GraduationCap className="size-4 shrink-0 text-[#F58220]" />

                        <span className="line-clamp-1">
                            {discipline?.name}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <FileText className="size-4 shrink-0 text-[#00AEEF]" />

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
                    className="w-full bg-[#00AEEF] text-white transition-all hover:bg-[#008fc5] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isQuizOrAssignment
                        ? "Route Coming Soon"
                        : "View Assessment"}

                    {!isQuizOrAssignment && (
                        <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
                    )}
                </Button>
            </CardContent>
        </Card>
    );
}