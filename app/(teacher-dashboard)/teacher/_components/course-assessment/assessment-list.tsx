"use client";

import { ClipboardList } from "lucide-react";

import AssessmentCard from "./assessment-card";
import { ITeacherAssessment } from "@/types/assesment.types";


interface AssessmentListProps {
    assessments: ITeacherAssessment[];
}

export default function AssessmentList({
    assessments,
}: AssessmentListProps) {
    if (!assessments || assessments.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-[#00AEEF]/10">
                    <ClipboardList className="size-8 text-[#00AEEF]" />
                </div>

                <h3 className="mt-4 text-lg font-semibold text-slate-800">
                    No assessments found
                </h3>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                    There are currently no assessments available for your courses.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {assessments.map((assessment) => (
                <AssessmentCard
                    key={assessment.id}
                    assessment={assessment}
                />
            ))}
        </div>
    );
}