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
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
                <div className="flex size-16 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ClipboardList className="size-8" />
                </div>

                <h3 className="mt-4 text-lg font-semibold text-foreground">
                    No assessments available
                </h3>

                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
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