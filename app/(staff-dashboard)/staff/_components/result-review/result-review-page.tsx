"use client";

import { Suspense, useState } from "react";
import { CheckCheck, CheckCircle2, Loader2, Send, Undo2 } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import { useReviewQuery } from "@/components/shared/result-review/review-filters";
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
import ApproveAllDialog from "./approve-all-dialog";
import ReturnResultDialog from "./return-result-dialog";
import { Button } from "@/components/ui/button";

export default function ResultReviewPage() {
    // The filters live in the URL
    return (
        <Suspense>
            <ResultReview />
        </Suspense>
    );
}

function ResultReview() {
    const { terms, term, setTermId, isPending: isLoadingTerms, error: termsError } = useResultTerm();
    const query = useReviewQuery();
    const { data: review, isLoading, isFetching, error } = useDisciplineReview(term?.id ?? null, query);
    const loadError = termsError ?? error;

    return (
        <main className="container mx-auto space-y-6 p-4 md:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Result Review</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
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

            {review && term && <DisciplineReview key={term.id} review={review} isFetching={isFetching} />}
        </main>
    );
}

function DisciplineReview({ review, isFetching }: { review: IDisciplineReview; isFetching: boolean }) {
    const termId = review.term.id;
    const [returning, setReturning] = useState<IReviewStudent | null>(null);
    const [isSubmitOpen, setIsSubmitOpen] = useState(false);

    const { mutateAsync: approve, isPending: isApproving, variables: approvingId } =
        useApproveStudentResult(termId);
    const { mutateAsync: submit, isPending: isSubmitting } = useSubmitDisciplineResults(termId);

    // The whole discipline, not only the filtered students
    const { APPROVED: approved, ALL: total } = review.summary;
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
            <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-semibold text-foreground">{review.discipline.name}</h2>
                        <ReviewStatusBadge status={review.status} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                        <span className="font-semibold tabular-nums text-foreground">
                            {approved} of {total}
                        </span>{" "}
                        students approved
                    </p>
                </div>

                {!isLocked &&
                    (review.term.isCurrent ? (
                        <Button type="button" isDisabled={!total} onClick={() => setIsSubmitOpen(true)}>
                            <CheckCheck />
                            Approve &amp; submit all
                        </Button>
                    ) : (
                        // An older term is approved student by student
                        <Button
                            type="button"
                            isDisabled={!review.canSubmit}
                            onClick={() => setIsSubmitOpen(true)}
                        >
                            <Send />
                            Submit to super admin
                        </Button>
                    ))}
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
                review={review}
                isFetching={isFetching}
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
                                        <Button variant="outline"
                                            type="button"
                                            isDisabled={!student.courses.some((c) => c.isFinalized)}
                                            onClick={() => setReturning(student)}
                                        >
                                            <Undo2 />
                                            Return to teacher
                                        </Button>
                                        {student.reviewStatus !== "APPROVED" && (
                                            <Button
                                                type="button"
                                                isDisabled={isApproving || student.blockers.length > 0}
                                                onClick={() => void handleApprove(student)}
                                            >
                                                {isBusy ? (
                                                    <Loader2 className="animate-spin" />
                                                ) : (
                                                    <CheckCircle2 />
                                                )}
                                                Approve
                                            </Button>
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

            {isSubmitOpen && review.term.isCurrent && (
                <ApproveAllDialog term={review.term} onClose={() => setIsSubmitOpen(false)} />
            )}

            <ConfirmSubmitDialog
                open={isSubmitOpen && !review.term.isCurrent}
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
