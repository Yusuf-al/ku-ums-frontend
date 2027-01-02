
"use client";

import { useState } from "react";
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
import ButtonLink from "@/components/shared/ButtonLink";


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
            toast.error(
                (error instanceof Error && error.message) ||
                "Failed to delete assessment"
            );
        }
    };

    return (
        <>
            <Card className="gap-0 py-0">
                <CardContent className="p-5 sm:p-6">
                    {/* Heading */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-secondary p-2.5 text-primary">
                                <ClipboardList className="h-5 w-5" />
                            </div>

                            <div>
                                <h2 className="font-bold text-foreground">
                                    Assessments
                                </h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {assessments.length} assessment
                                    {assessments.length === 1 ? "" : "s"} created
                                </p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            onClick={() => setCreateOpen(true)}
                        >
                            <Plus />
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
                                        className="flex flex-col gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/30 hover:bg-secondary sm:flex-row sm:items-center"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-semibold text-foreground">
                                                {assessment.name}
                                            </p>

                                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                                <p className="text-xs font-semibold text-primary">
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
                                                <p className="text-xs text-muted-foreground">
                                                    Max marks
                                                </p>
                                                <p className="font-semibold text-foreground">
                                                    {toNumber(
                                                        assessment.maxMarks
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`inline-flex w-fit items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold ${status.badge}`}
                                        >
                                            <span
                                                className={`mr-1.5 size-1.5 rounded-full ${status.dot}`}
                                            />
                                            {formatStatus(assessment.status)}
                                        </span>

                                        <div className="flex items-center gap-2">
                                            <ButtonLink variant="outline" size="sm"
                                                href={`/teacher/dashboard/courses/assessment/${assessment.id}`}
                                                className="w-fit"
                                            >
                                                <Eye />
                                                View
                                            </ButtonLink>

                                            <Button
                                                type="button"
                                                variant="danger"
                                                size="icon-sm"
                                                aria-label={`Delete ${assessment.name}`}
                                                onClick={() =>
                                                    setDeleteAssessmentId(
                                                        assessment.id
                                                    )
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="rounded-xl border border-dashed p-8 text-center">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground/70">
                                <ClipboardList className="h-5 w-5" />
                            </div>

                            <p className="mt-3 text-sm font-semibold text-foreground">
                                {assessments.length === 0
                                    ? "No assessments yet"
                                    : "No assessments in this section"}
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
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
