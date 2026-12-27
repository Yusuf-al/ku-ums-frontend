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
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <div className="flex size-16 items-center justify-center rounded-xl bg-primary/10">
                    <ClipboardList className="size-8 text-primary" />
                </div>

                <h3 className="mt-4 text-lg font-semibold text-foreground">
                    No assessments found
                </h3>

                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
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