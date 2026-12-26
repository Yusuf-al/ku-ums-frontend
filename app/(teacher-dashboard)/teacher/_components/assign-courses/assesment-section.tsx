
"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ClipboardList, Eye, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CourseAssessmentComponent } from "@/types/assesment.types";
import {
    DEFAULT_STATUS_STYLE,
    formatStatus,
    getAssessmentTypeLabel,
    isSectionExempt,
    matchesSectionFilter,
    type SectionFilterValue,
    STATUS_STYLES,
    toNumber,
} from "@/lib/assesment.utils";

import CreateAssessmentDialog from "./create-assesment-dialog";
import SectionBadge from "../course-assessment/section-badge";
import SectionFilter from "../course-assessment/section-filter";
import { useDeleteCourseAssessment } from "@/hooks/ca.hook";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";


interface Props {
    courseId: string;
    assessments: CourseAssessmentComponent[];
}

export default function AssessmentSection({
    courseId,
    assessments,
}: Props) {
    const [createOpen, setCreateOpen] = useState(false);
    const [deleteAssessmentId, setDeleteAssessmentId] = useState<string | null>(
        null
    );

    const [sectionFilter, setSectionFilter] = useState<SectionFilterValue>("ALL");

    const visibleAssessments = assessments.filter((assessment) =>
        matchesSectionFilter(assessment, sectionFilter)
    );

    // Created before sections existed: they block finalizing the course result
    const unassignedCount = assessments.filter(
        (assessment) => !isSectionExempt(assessment.type) && !assessment.section
    ).length;

    const deleteMutation = useDeleteCourseAssessment(
        deleteAssessmentId ?? ""
    );

    const handleDelete = async () => {
        if (!deleteAssessmentId) return;

        try {
            await deleteMutation.mutateAsync();
            toast.success("Assessment deleted successfully");
            setDeleteAssessmentId(null);
        } catch (error) {
            toast.error("Failed to delete assessment");
        }
    };

    return (
        <>
            <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="p-5 sm:p-6">
                    {/* Heading */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                                <ClipboardList className="h-5 w-5" />
                            </div>

                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Assessments
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    {assessments.length} assessment
                                    {assessments.length === 1 ? "" : "s"} created
                                </p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            className="rounded-lg"
                            onClick={() => setCreateOpen(true)}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            New assessment
                        </Button>
                    </div>

                    {unassignedCount > 0 && (
                        <div className="mb-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                            {unassignedCount} assessment{unassignedCount === 1 ? " has" : "s have"} no
                            section. Open and update {unassignedCount === 1 ? "it" : "them"} before
                            finalizing results.
                        </div>
                    )}

                    {assessments.length > 0 && (
                        <div className="mb-5">
                            <SectionFilter
                                assessments={assessments}
                                value={sectionFilter}
                                onChange={setSectionFilter}
                            />
                        </div>
                    )}

                    {/* Assessment list */}
                    {visibleAssessments.length > 0 ? (
                        <ul className="space-y-3">
                            {visibleAssessments.map((assessment) => {
                                const status =
                                    STATUS_STYLES[
                                    assessment.status?.toUpperCase()
                                    ] ?? DEFAULT_STATUS_STYLE;

                                return (
                                    <li
                                        key={assessment.id}
                                        className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 transition-colors hover:border-cyan-200 hover:bg-cyan-50/30 sm:flex-row sm:items-center"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-semibold text-slate-900">
                                                {assessment.name}
                                            </p>

                                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                                <p className="text-xs font-semibold text-cyan-700">
                                                    {getAssessmentTypeLabel(
                                                        assessment.type
                                                    )}
                                                </p>
                                                <SectionBadge
                                                    type={assessment.type}
                                                    section={assessment.section}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 text-sm">
                                            <div>
                                                <p className="text-xs text-slate-500">
                                                    Max marks
                                                </p>
                                                <p className="font-semibold text-slate-800">
                                                    {toNumber(
                                                        assessment.maxMarks
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`inline-flex w-fit items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${status.badge}`}
                                        >
                                            <span
                                                className={`mr-1.5 size-1.5 rounded-full ${status.dot}`}
                                            />
                                            {formatStatus(assessment.status)}
                                        </span>

                                        <div className="flex items-center gap-2">
                                            <Link
                                                href={`/teacher/dashboard/courses/assessment/${assessment.id}`}
                                                className="inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-cyan-700 transition-colors hover:border-cyan-300 hover:bg-cyan-50"
                                            >
                                                <Eye className="size-3.5" />
                                                View
                                            </Link>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                aria-label={`Delete ${assessment.name}`}
                                                onClick={() =>
                                                    setDeleteAssessmentId(
                                                        assessment.id
                                                    )
                                                }
                                                className="size-8 rounded-lg border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="rounded-xl border border-dashed p-8 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                <ClipboardList className="h-5 w-5" />
                            </div>

                            <p className="mt-3 text-sm font-semibold text-slate-700">
                                {assessments.length === 0
                                    ? "No assessments yet"
                                    : "No assessments in this section"}
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                {assessments.length === 0
                                    ? "Create the first assessment for this course."
                                    : "Choose another section to see the rest."}
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create assessment */}
            <CreateAssessmentDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                courseId={courseId}
            />

            {/* Delete confirmation */}
            <ConfirmSubmitDialog
                open={!!deleteAssessmentId}
                onOpenChange={(open: any) => {
                    if (!open && !deleteMutation.isPending) {
                        setDeleteAssessmentId(null);
                    }
                }}
                onConfirm={handleDelete}
                title="Delete assessment?"
                description="Are you sure you want to delete this assessment? This action cannot be undone."
                confirmText="Delete assessment"
                isLoading={deleteMutation.isPending}
            />
        </>
    );
}
