"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    AlertCircle,
    AlertTriangle,
    ArrowLeft,
    GraduationCap,
    Loader2,
    RefreshCw,
    Save,
    ShieldCheck,
    UsersRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";


import CourseResultTable from "./course-result-table";
import ResultSummaryCards, { type ResultStats } from "./result-summary-cards";
import { useCourseResultPreview, useGenerateCourseResults } from "@/hooks/result.hook";
import {
    applyRowEdits,
    hasEditError,
    IRowEdits,
    savedInputs,
    toFinalExamMarks,
    toOverride,
} from "@/lib/result.utils";
import {
    ICourseResultRow,
    ICourseResultSummary,
    IGenerateCourseResultPayload,
    isFinalizeBlocked,
    RESULT_FLAGS,
} from "@/types/result.types";


interface Props {
    offeredCourseId: string;
}

const errorMessage = (error: unknown, fallback: string) =>
    error instanceof Error && error.message ? error.message : fallback;

export default function CreateResultView({ offeredCourseId }: Props) {
    const { data, isPending, isError, error, refetch, isFetching } =
        useCourseResultPreview(offeredCourseId);
    const { mutateAsync: generate, isPending: isSubmitting } =
        useGenerateCourseResults(offeredCourseId);

    const [confirmOpen, setConfirmOpen] = useState(false);

    // Unsaved final exam / attendance input per student, until saved or finalized
    const [edits, setEdits] = useState<Record<string, IRowEdits>>({});

    const summary: ICourseResultSummary | undefined = data?.data;
    const rows = useMemo<ICourseResultRow[]>(
        () =>
            summary?.results.map((row) =>
                applyRowEdits(row, edits[row.studentId], summary)
            ) ?? [],
        [summary, edits]
    );

    const handleEdit = (row: ICourseResultRow, field: keyof IRowEdits, value: string) =>
        setEdits((current) => {
            const { [row.studentId]: previous, ...rest } = current;
            const next: IRowEdits = { ...previous, [field]: value };
            const saved = summary?.results.find((r) => r.studentId === row.studentId);

            // Back to the saved mark -> nothing to save
            if (saved && value === savedInputs(saved)[field]) delete next[field];

            return Object.keys(next).length ? { ...rest, [row.studentId]: next } : rest;
        });

    const editCount = Object.keys(edits).length;
    const hasErrors = Object.values(edits).some(hasEditError);

    const getEditedMarks = (): Pick<
        IGenerateCourseResultPayload,
        "attendanceOverrides" | "finalExamMarks"
    > => {
        const editable = (summary?.results ?? []).filter((row) => !row.isFinalized);

        return {
            attendanceOverrides: editable.flatMap((row) => {
                const value = edits[row.studentId]?.attendance;
                return value === undefined
                    ? []
                    : { studentId: row.studentId, marks: toOverride(row, value) };
            }),
            finalExamMarks: editable.flatMap((row) => {
                const value = edits[row.studentId]?.finalExam;
                return value === undefined
                    ? []
                    : { studentId: row.studentId, marks: toFinalExamMarks(value) };
            }),
        };
    };

    const stats = useMemo<ResultStats>(() => {
        const finalized = rows.filter((r) => r.isFinalized).length;
        const incomplete = rows.filter(
            (r) => !r.isFinalized && isFinalizeBlocked(r)
        ).length;
        const ready = rows.filter(
            (r) => !r.isFinalized && !isFinalizeBlocked(r)
        ).length;
        const missingSection = rows.filter(
            (r) =>
                !r.isFinalized &&
                !isFinalizeBlocked(r) &&
                r.warnings.includes(RESULT_FLAGS.MISSING_SECTION_MARK)
        ).length;

        return {
            total: rows.length,
            finalized,
            ready,
            incomplete,
            missingSection,
            averageTotal: rows.length ? rows.reduce((s, r) => s + r.totalMarks, 0) / rows.length : 0,
            passRate: rows.length ? (rows.filter((r) => r.gradePoint > 0).length / rows.length) * 100 : 0,
        };
    }, [rows]);

    const handleSaveDraft = async () => {
        try {
            const res = await generate({
                finalize: false,
                ...getEditedMarks(),
            });
            setEdits({});
            toast.success(`Draft saved for ${res.data.persisted} student(s).`);
        } catch (err) {
            console.error("Save draft error:", err);
            toast.error(errorMessage(err, "Failed to save draft results."));
        }
    };

    const handleFinalize = async () => {
        try {
            const res = await generate({
                finalize: true,
                ...getEditedMarks(),
            });
            setEdits({});
            toast.success(`Finalized ${res.data.finalized} student result(s).`);
            setConfirmOpen(false);
        } catch (err) {
            console.error("Finalize results error:", err);
            toast.error(errorMessage(err, "Failed to finalize results."));
        }
    };

    const busy = isSubmitting || isFetching;

    return (
        <main className="min-h-screen bg-slate-50/70">
            <div className="mx-auto w-full max-w-[1800px] space-y-5 px-[clamp(0.5rem,1.5vw,1.5rem)] py-4">
                {/* Page heading */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-cyan-100 p-2.5 text-cyan-800">
                            <GraduationCap className="h-5 w-5" />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold text-slate-900">Course result</h1>
                            <p className="text-sm text-slate-500">
                                {summary
                                    ? `${summary.offeredCourse.courseCode} · ${summary.offeredCourse.courseTitle} · ${summary.offeredCourse.termName}`
                                    : "Review, calculate and finalize student results"}
                            </p>
                        </div>
                    </div>

                    <Button variant="outline" className="rounded-lg">
                        <Link
                            href={`/teacher/dashboard/courses/${offeredCourseId}`}
                            className="flex items-center"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to course
                        </Link>
                    </Button>
                </div>

                {/* Loading */}
                {isPending && (
                    <div className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white"
                                />
                            ))}
                        </div>
                        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                        <div className="rounded-full bg-red-50 p-3 text-red-600">
                            <AlertCircle className="h-7 w-7" />
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-900">Failed to calculate results</h3>

                        <p className="mt-1 max-w-sm text-sm text-slate-500">
                            {errorMessage(
                                error,
                                "The results could not be calculated. The course may not exist, or you may not be assigned to it."
                            )}
                        </p>

                        <Button variant="outline" className="mt-4" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                )}

                {/* Content */}
                {summary && (
                    <>
                        {/* Empty */}
                        {rows.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                    <UsersRound className="h-5 w-5" />
                                </div>
                                <p className="mt-3 text-sm font-semibold text-slate-700">
                                    No registered students
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Results can be generated once students register for this course.
                                </p>
                            </div>
                        ) : (
                            <>
                                <ResultSummaryCards stats={stats} />

                                {/* Notices */}
                                {summary.courseWarnings.map((warning) => (
                                    <Notice key={warning} tone="amber">
                                        {warning}
                                    </Notice>
                                ))}
                                {stats.incomplete > 0 && (
                                    <Notice tone="amber">
                                        {stats.incomplete} student{stats.incomplete === 1 ? " is" : "s are"} missing a
                                        final exam mark or an assessment section. Their results stay in draft
                                        and are not finalized.
                                    </Notice>
                                )}
                                {summary.skippedNoEnrollment.length > 0 && (
                                    <Notice tone="red">
                                        {summary.skippedNoEnrollment.length} registered student
                                        {summary.skippedNoEnrollment.length === 1 ? " has" : "s have"} no term
                                        enrollment and cannot get a result. Contact the registrar.
                                    </Notice>
                                )}

                                {/* Actions */}
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                                    <p className="text-sm text-slate-500">
                                        Enter the final exam marks and check the attendance marks, which are
                                        filled in automatically and can be edited. Assessments use the average
                                        of the best score in each section.
                                        {editCount > 0 && (
                                            <span className="font-semibold text-cyan-700">
                                                {" "}
                                                Unsaved changes for {editCount} student{editCount === 1 ? "" : "s"}.
                                            </span>
                                        )}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <Button variant="outline" onClick={() => refetch()} isDisabled={busy}>
                                            <RefreshCw
                                                className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
                                            />
                                            Recalculate
                                        </Button>

                                        <Button
                                            variant="outline"
                                            onClick={handleSaveDraft}
                                            isDisabled={
                                                busy ||
                                                hasErrors ||
                                                stats.ready + stats.incomplete === 0
                                            }
                                        >
                                            {isSubmitting ? (
                                                <Loader2 className="mr-2 size-4 animate-spin" />
                                            ) : (
                                                <Save className="mr-2 size-4" />
                                            )}
                                            Save draft
                                        </Button>

                                        <Button
                                            onClick={() => setConfirmOpen(true)}
                                            isDisabled={busy || hasErrors || stats.ready === 0}
                                            className="bg-[#075477] hover:bg-[#0088C2]"
                                        >
                                            <ShieldCheck className="mr-2 size-4" />
                                            Finalize results
                                            {stats.ready > 0 && ` (${stats.ready})`}
                                        </Button>
                                    </div>
                                </div>

                                <CourseResultTable
                                    rows={rows}
                                    edits={edits}
                                    onEdit={handleEdit}
                                    disabled={isSubmitting}
                                />
                            </>
                        )}
                    </>
                )}
            </div>

            <ConfirmSubmitDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                onConfirm={handleFinalize}
                isLoading={isSubmitting}
                title="Finalize Course Results"
                description={`This will recalculate and finalize results for ${stats.ready} student${stats.ready === 1 ? "" : "s"
                    }.${stats.incomplete > 0
                        ? ` ${stats.incomplete} student${stats.incomplete === 1 ? "" : "s"} that are incomplete will stay in draft.`
                        : ""
                    }${stats.missingSection > 0
                        ? ` ${stats.missingSection} of them ${stats.missingSection === 1 ? "has" : "have"} no mark in a section, which counts as 0.`
                        : ""
                    }${stats.finalized > 0 ? ` ${stats.finalized} already finalized result(s) are kept as they are.` : ""
                    } Please check the values before confirming.`}
                confirmText="Confirm & Finalize"
            />
        </main>
    );
}

function Notice({ tone, children }: { tone: "amber" | "red"; children: React.ReactNode }) {
    const styles =
        tone === "amber"
            ? "border-amber-200 bg-amber-50 text-amber-800"
            : "border-red-200 bg-red-50 text-red-800";

    return (
        <div className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${styles}`}>
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            {children}
        </div>
    );
}