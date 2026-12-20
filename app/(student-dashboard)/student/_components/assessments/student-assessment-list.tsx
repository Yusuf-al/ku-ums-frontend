"use client";

import { ClipboardList } from "lucide-react";
import AssessmentCard from "./student-assessment-card";
import { IStudentAssessment } from "@/types/assesment.types";


interface AssessmentListProps {
    assessments: IStudentAssessment[];
}

export default function AssessmentList({
    assessments,
}: AssessmentListProps) {
    if (!assessments.length) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-[#00AEEF]/10 text-[#00AEEF]">
                    <ClipboardList className="size-8" />
                </div>

                <h3 className="mt-4 text-lg font-semibold text-slate-800">
                    No assessments available
                </h3>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                    Your course assessments will appear here when they are published.
                </p>
            </div>
        );
    }

    return (
        // <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="flex flex-col gap-4">
            {assessments.map((assessment) => (
                <AssessmentCard
                    key={assessment.id}
                    assessment={assessment}
                />
            ))}
        </div>
    );
}