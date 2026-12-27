"use client";

import { Loader2, Send, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import ReviewNotice from "@/components/shared/result-review/review-notice";
import ReviewStatusBadge from "@/components/shared/result-review/review-status-badge";
import TeacherContact from "@/components/shared/result-review/teacher-contact";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useApproveAndSubmitDiscipline, useDisciplineReview } from "@/hooks/resultReview.hook";
import { getApiError } from "@/lib/profile.utils";
import type { IReviewStudent, IReviewTerm } from "@/types/resultReview.types";

// No filters and no limit: the dialog has to list everyone who gets approved
const EVERYONE = {};

/** Staff: every result of the current term, then approve and submit in one step */
export default function ApproveAllDialog({ term, onClose }: { term: IReviewTerm; onClose: () => void }) {
    const { data: review, isPending, isFetching, error } = useDisciplineReview(term.id, EVERYONE);
    const { mutateAsync: approveAndSubmit, isPending: isSubmitting } =
        useApproveAndSubmitDiscipline(term.id);

    const students = review?.students ?? [];
    const blocked = students.filter((student) => student.blockers.length > 0);
    // Problems first, so nobody has to scroll for them
    const sorted = [...blocked, ...students.filter((student) => !student.blockers.length)];
    const canConfirm = !!students.length && !blocked.length && !isFetching && !isSubmitting;

    const handleConfirm = async () => {
        if (!review) return;
        try {
            await approveAndSubmit(review.reviewToken);
            toast.success("All results are approved and submitted to the super admin.");
            onClose();
        } catch (error) {
            // The list is refetched, so the dialog stays open and shows what changed
            toast.error(getApiError(error, "Failed to submit the results."));
        }
    };

    return (
        <Dialog
            isOpen
            isDismissable={false}
            isKeyboardDismissDisabled={isSubmitting}
            onOpenChange={(open) => {
                if (!open && !isSubmitting) onClose();
            }}
            className="sm:max-w-3xl"
        >
            <DialogHeader className="pr-10">
                <DialogTitle>Approve and submit all results?</DialogTitle>
                <DialogDescription>
                    {term.name} · {term.academicSession}
                    {review && ` · ${review.discipline.name}`}. After this only the super admin can hand the
                    results back for changes.
                </DialogDescription>
            </DialogHeader>

            {isPending && <ReviewNotice tone="neutral">Loading all results...</ReviewNotice>}
            {error && <ReviewNotice tone="error">{getApiError(error)}</ReviewNotice>}

            {review && (
                <>
                    {blocked.length > 0 && (
                        <ReviewNotice tone="warning">
                            <span className="font-semibold">
                                {blocked.length} of {students.length} students cannot be approved yet.
                            </span>{" "}
                            They are listed first. Nothing can be submitted until their courses are finalized.
                        </ReviewNotice>
                    )}

                    <ul
                        // Focusable, so the list also scrolls with the keyboard
                        tabIndex={0}
                        aria-label="Results to submit"
                        className="max-h-[50dvh] divide-y divide-border overflow-y-auto rounded-xl border border-border outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                    >
                        {sorted.map((student) => (
                            <StudentRow key={student.enrollmentId} student={student} />
                        ))}
                    </ul>
                </>
            )}

            <DialogFooter>
                <Button variant="outline" isDisabled={isSubmitting} onClick={onClose}>
                    Cancel
                </Button>
                <Button isDisabled={!canConfirm} onClick={() => void handleConfirm()}>
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
                    {isSubmitting ? "Submitting..." : "Approve & submit"}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}

function StudentRow({ student }: { student: IReviewStudent }) {
    // Unfinished courses are marked in the table; this is what the table cannot show
    const otherBlockers = student.blockers.filter((blocker) => !blocker.endsWith("is not finalized"));

    return (
        <li className="px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="min-w-0 flex-1 basis-40 text-sm font-semibold text-foreground">
                    {student.name}
                    <span className="ml-2 font-normal text-muted-foreground">
                        {[student.studentId, student.academicYear, student.academicTerm].filter(Boolean).join(" · ")}
                    </span>
                </p>
                <span className="text-xs text-muted-foreground">
                    Term GPA{" "}
                    <span className="font-semibold tabular-nums text-foreground">
                        {student.termGpa?.toFixed(2) ?? "–"}
                    </span>
                </span>
                <ReviewStatusBadge status={student.reviewStatus} />
            </div>

            {otherBlockers.length > 0 && (
                <p className="mt-1.5 text-xs font-medium text-amber-700">{otherBlockers.join(" · ")}</p>
            )}

            <table className="mt-2 w-full text-xs">
                <caption className="sr-only">Courses of {student.name}</caption>
                <thead className="sr-only">
                    <tr>
                        <th scope="col">Course</th>
                        <th scope="col">Total marks</th>
                        <th scope="col">Grade</th>
                    </tr>
                </thead>
                <tbody>
                    {student.courses.map((course) => (
                        <tr key={course.resultId ?? course.courseCode} className={course.isFinalized ? "" : "bg-amber-50"}>
                            <td className="rounded-l-md px-2 py-1.5 text-muted-foreground">
                                <span className="font-semibold text-foreground">{course.courseCode}</span> {course.title}
                                {/* Someone has to finalize it first, so show whom to contact */}
                                {!course.isFinalized && (
                                    <div className="mt-1.5">
                                        <TeacherContact course={course} student={student} />
                                    </div>
                                )}
                            </td>
                            {course.isFinalized ? (
                                <>
                                    <td className="w-16 px-2 py-1.5 text-right tabular-nums">{course.totalMarks}</td>
                                    <td className="w-24 rounded-r-md px-2 py-1.5 text-right tabular-nums">
                                        <span className="font-semibold text-foreground">{course.letterGrade}</span>{" "}
                                        <span className="text-muted-foreground">({course.gradePoint?.toFixed(2)})</span>
                                    </td>
                                </>
                            ) : (
                                <td colSpan={2} className="rounded-r-md px-2 py-1.5 text-right font-semibold text-amber-800">
                                    <span className="inline-flex items-center gap-1.5">
                                        <TriangleAlert className="size-3.5" />
                                        {course.returnRemarks ? "Back with the teacher" : "Not finalized"}
                                    </span>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </li>
    );
}
