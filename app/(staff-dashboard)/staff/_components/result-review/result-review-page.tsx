"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, Undo2 } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import ReviewStatusBadge from "@/components/shared/result-review/review-status-badge";
import StudentResultList from "@/components/shared/result-review/student-result-list";
import TermSelect, { useResultTerm } from "@/components/shared/result-review/term-select";
import {
    useApproveStudentResult,
    useDisciplineReview,
    useSubmitDisciplineResults,
} from "@/hooks/resultReview.hook";
import { formatDate } from "@/lib/formateDate";
import type { IDisciplineReview, IReviewStudent } from "@/types/resultReview.types";
import ReturnResultDialog from "./return-result-dialog";

export default function ResultReviewPage() {
    const { terms, term, setTermId, isPending: isLoadingTerms, error: termsError } = useResultTerm();
    const { data: review, isLoading, error } = useDisciplineReview(term?.id ?? null);
    const loadError = termsError ?? error;

    return (
        <main className="container mx-auto space-y-6 p-4 md:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#123B59]">Result Review</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Check each student of your discipline, then submit everything to the super admin.
                    </p>
                </div>
                {term && <TermSelect terms={terms} value={term.id} onChange={setTermId} />}
            </div>

            {(isLoadingTerms || isLoading) && <ReviewNotice tone="neutral">Loading results...</ReviewNotice>}
            {loadError && <ReviewNotice tone="error">{loadError.message}</ReviewNotice>}
            {!isLoadingTerms && !termsError && !term && (
                <ReviewNotice tone="neutral">
                    Results can be reviewed once a term is in progress.
                </ReviewNotice>
            )}

            {review && term && <DisciplineReview key={term.id} review={review} />}
        </main>
    );
}

function DisciplineReview({ review }: { review: IDisciplineReview }) {
    const termId = review.term.id;
    const [returning, setReturning] = useState<IReviewStudent | null>(null);
    const [isSubmitOpen, setIsSubmitOpen] = useState(false);

    const { mutateAsync: approve, isPending: isApproving, variables: approvingId } =
        useApproveStudentResult(termId);
    const { mutateAsync: submit, isPending: isSubmitting } = useSubmitDisciplineResults(termId);

    const approved = review.students.filter((s) => s.reviewStatus === "APPROVED").length;
    const total = review.students.length;
    const isPublished = !!review.term.resultsPublishedAt;
    const isLocked = isPublished || review.status === "SUBMITTED";

    const handleApprove = async (student: IReviewStudent) => {
        try {
            await approve(student.enrollmentId);
            toast.success(`${student.name} approved.`);
        } catch (error: any) {
            toast.error(error?.message ?? "Failed to approve the result.");
        }
    };

    const handleSubmit = async () => {
        try {
            await submit();
            toast.success("Results submitted to the super admin.");
        } catch (error: any) {
            toast.error(error?.message ?? "Failed to submit the results.");
        }
        setIsSubmitOpen(false);
    };

    return (
        <>
            <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-semibold text-[#123B59]">{review.discipline.name}</h2>
                        <ReviewStatusBadge status={review.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        <span className="font-semibold tabular-nums text-slate-800">
                            {approved} of {total}
                        </span>{" "}
                        students approved
                    </p>
                </div>

                {!isLocked && (
                    <button
                        type="button"
                        disabled={!review.canSubmit}
                        onClick={() => setIsSubmitOpen(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#007FAE] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#006b93] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Send className="size-4" />
                        Submit to super admin
                    </button>
                )}
            </section>

            {isPublished && (
                <ReviewNotice tone="success">
                    Results of this term were published on {formatDate(review.term.resultsPublishedAt)}.
                </ReviewNotice>
            )}
            {!isPublished && review.status === "SUBMITTED" && (
                <ReviewNotice tone="success">
                    Submitted by {review.submittedBy} on {formatDate(review.submittedAt)}. Nothing can change
                    unless the super admin returns the results.
                </ReviewNotice>
            )}
            {!isPublished && review.status === "RETURNED" && (
                <ReviewNotice tone="warning">
                    <span className="font-semibold">Returned by the super admin:</span> {review.remarks}
                </ReviewNotice>
            )}

            <StudentResultList
                students={review.students}
                renderActions={
                    isLocked
                        ? undefined
                        : (student) => {
                            const isBusy = isApproving && approvingId === student.enrollmentId;
                            return (
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-xs leading-5 text-amber-700">
                                        {student.reviewStatus !== "APPROVED" && student.blockers.join(" · ")}
                                    </p>
                                    <div className="flex shrink-0 gap-3">
                                        <button
                                            type="button"
                                            disabled={!student.courses.some((c) => c.isFinalized)}
                                            onClick={() => setReturning(student)}
                                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Undo2 className="size-4" />
                                            Return to teacher
                                        </button>
                                        {student.reviewStatus !== "APPROVED" && (
                                            <button
                                                type="button"
                                                disabled={isApproving || student.blockers.length > 0}
                                                onClick={() => void handleApprove(student)}
                                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {isBusy ? (
                                                    <Loader2 className="size-4 animate-spin" />
                                                ) : (
                                                    <CheckCircle2 className="size-4" />
                                                )}
                                                Approve
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        }
                }
            />

            {returning && (
                <ReturnResultDialog
                    termId={termId}
                    student={returning}
                    onClose={() => setReturning(null)}
                />
            )}

            <ConfirmSubmitDialog
                open={isSubmitOpen}
                onOpenChange={setIsSubmitOpen}
                onConfirm={handleSubmit}
                isLoading={isSubmitting}
                title={`Submit results of ${total} students?`}
                description="After this only the super admin can hand the results back for changes."
                confirmText="Submit"
            />
        </>
    );
}
