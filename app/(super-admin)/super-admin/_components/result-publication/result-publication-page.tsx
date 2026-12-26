"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, Lock, Megaphone, Undo2 } from "lucide-react";
import { toast } from "sonner";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import ReviewNotice from "@/components/shared/result-review/review-notice";
import ReviewStatusBadge from "@/components/shared/result-review/review-status-badge";
import StudentResultList from "@/components/shared/result-review/student-result-list";
import TermSelect, { useResultTerm } from "@/components/shared/result-review/term-select";
import {
    useDisciplineReview,
    usePublishTermResults,
    useReturnDisciplineResults,
    useReviewOverview,
} from "@/hooks/resultReview.hook";
import { formatDate } from "@/lib/formateDate";
import type { IReviewDiscipline, IReviewOverview } from "@/types/resultReview.types";

export default function ResultPublicationPage() {
    const { terms, term, setTermId, isPending: isLoadingTerms, error: termsError } = useResultTerm();
    const { data: overview, isLoading, error } = useReviewOverview(term?.id ?? null);
    const loadError = termsError ?? error;

    return (
        <main className="container mx-auto space-y-6 p-4 md:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#123B59]">Result Publication</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Recheck and publish once every discipline has submitted its results.
                    </p>
                </div>
                {term && <TermSelect terms={terms} value={term.id} onChange={setTermId} />}
            </div>

            {(isLoadingTerms || isLoading) && <ReviewNotice tone="neutral">Loading results...</ReviewNotice>}
            {loadError && <ReviewNotice tone="error">{loadError.message}</ReviewNotice>}
            {!isLoadingTerms && !termsError && !term && (
                <ReviewNotice tone="neutral">
                    Results can be published once a term is in progress.
                </ReviewNotice>
            )}

            {overview && term && <Overview key={term.id} overview={overview} />}
        </main>
    );
}

function Overview({ overview }: { overview: IReviewOverview }) {
    const { term, disciplines, isUnlocked, isPublished } = overview;
    const [selected, setSelected] = useState<IReviewDiscipline | null>(null);
    const [returning, setReturning] = useState<IReviewDiscipline | null>(null);
    const [isPublishOpen, setIsPublishOpen] = useState(false);
    const { mutateAsync: publish, isPending: isPublishing } = usePublishTermResults(term.id);

    const submitted = disciplines.filter((d) => d.status === "SUBMITTED").length;
    const students = disciplines.reduce((sum, d) => sum + d.total, 0);
    const canOpen = isUnlocked || isPublished;

    const handlePublish = async () => {
        try {
            await publish();
            toast.success("Results are published. Students can see them now.");
        } catch (error: any) {
            toast.error(error?.message ?? "Failed to publish the results.");
        }
        setIsPublishOpen(false);
    };

    if (!disciplines.length) {
        return <ReviewNotice tone="neutral">No student is registered in this term yet.</ReviewNotice>;
    }

    if (selected && canOpen) {
        return (
            <DisciplineDetail
                termId={term.id}
                discipline={selected}
                onBack={() => setSelected(null)}
            />
        );
    }

    return (
        <>
            {isPublished ? (
                <ReviewNotice tone="success">
                    Published on {formatDate(term.resultsPublishedAt)}.
                    {term.status === "IN_PROGRESS" && (
                        <>
                            {" "}
                            Next, complete the term in{" "}
                            <Link
                                href="/super-admin/dashboard/view-term"
                                className="font-semibold underline underline-offset-2"
                            >
                                Term Management
                            </Link>
                            .
                        </>
                    )}
                </ReviewNotice>
            ) : (
                <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-semibold text-[#123B59]">
                            <span className="tabular-nums">
                                {submitted} of {disciplines.length}
                            </span>{" "}
                            disciplines submitted
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                            {!isUnlocked && <Lock className="size-3.5" />}
                            {isUnlocked
                                ? "Everything is ready to recheck and publish."
                                : "Student results open here when all of them have submitted."}
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => setIsPublishOpen(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#007FAE] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#006b93] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Megaphone className="size-4" />
                        Publish results
                    </button>
                </section>
            )}

            <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[680px] text-sm">
                    <thead className="bg-slate-50 text-left text-xs text-slate-500">
                        <tr>
                            <th className="px-5 py-3 font-semibold">Discipline</th>
                            <th className="px-4 py-3 font-semibold">Approved students</th>
                            <th className="px-4 py-3 font-semibold">Status</th>
                            <th className="px-4 py-3 font-semibold">Submitted by</th>
                            <th className="px-5 py-3">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {disciplines.map((item) => (
                            <tr key={item.discipline.id}>
                                <td className="px-5 py-4 font-semibold text-[#123B59]">{item.discipline.name}</td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-emerald-500"
                                                style={{ width: `${(item.approved / item.total) * 100}%` }}
                                            />
                                        </div>
                                        <span className="whitespace-nowrap tabular-nums text-slate-600">
                                            {item.approved}/{item.total}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    <ReviewStatusBadge status={item.status} />
                                </td>
                                <td className="px-4 py-4 text-slate-600">
                                    {item.status === "SUBMITTED"
                                        ? `${item.submittedBy ?? "Staff"}, ${formatDate(item.submittedAt)}`
                                        : "–"}
                                </td>
                                <td className="px-5 py-4">
                                    <div className="flex justify-end gap-2">
                                        {!isPublished && item.status === "SUBMITTED" && (
                                            <button
                                                type="button"
                                                onClick={() => setReturning(item.discipline)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                                            >
                                                <Undo2 className="size-3.5" />
                                                Return
                                            </button>
                                        )}
                                        {canOpen && (
                                            <button
                                                type="button"
                                                onClick={() => setSelected(item.discipline)}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8F7FD] px-3 py-1.5 text-xs font-semibold text-[#007FAE] transition hover:bg-[#d5f0fb]"
                                            >
                                                <Eye className="size-3.5" />
                                                View results
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            {returning && (
                <ReturnDisciplineDialog
                    termId={term.id}
                    discipline={returning}
                    onClose={() => setReturning(null)}
                />
            )}

            <ConfirmSubmitDialog
                open={isPublishOpen}
                onOpenChange={setIsPublishOpen}
                onConfirm={handlePublish}
                isLoading={isPublishing}
                title={`Publish ${term.name} (${term.academicSession})?`}
                description={`${students} students will see their course results, GPA and CGPA right away. Published results cannot be taken back.`}
                confirmText="Publish"
            />
        </>
    );
}

function DisciplineDetail({
    termId,
    discipline,
    onBack,
}: {
    termId: string;
    discipline: IReviewDiscipline;
    onBack: () => void;
}) {
    const { data: review, isPending, error } = useDisciplineReview(termId, discipline.id);

    return (
        <>
            <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#007FAE] hover:underline"
            >
                <ArrowLeft className="size-4" />
                All disciplines
            </button>
            <h2 className="text-lg font-semibold text-[#123B59]">{discipline.name}</h2>

            {isPending && <ReviewNotice tone="neutral">Loading results...</ReviewNotice>}
            {error && <ReviewNotice tone="error">{error.message}</ReviewNotice>}
            {review && <StudentResultList students={review.students} />}
        </>
    );
}

function ReturnDisciplineDialog({
    termId,
    discipline,
    onClose,
}: {
    termId: string;
    discipline: IReviewDiscipline;
    onClose: () => void;
}) {
    const [remarks, setRemarks] = useState("");
    const { mutateAsync: returnResults, isPending } = useReturnDisciplineResults(termId);

    const handleConfirm = async () => {
        try {
            await returnResults({ disciplineId: discipline.id, remarks: remarks.trim() });
            toast.success(`Results were returned to ${discipline.name}.`);
        } catch (error: any) {
            toast.error(error?.message ?? "Failed to return the results.");
        }
        onClose();
    };

    return (
        <ConfirmSubmitDialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            onConfirm={handleConfirm}
            isLoading={isPending}
            confirmDisabled={remarks.trim().length < 3}
            title={`Return results to ${discipline.name}?`}
            description="Its staff can correct individual students and have to submit again. Publishing stays locked until then."
            confirmText="Return"
        >
            <label className="block text-sm font-medium">
                What has to be corrected?
                <textarea
                    value={remarks}
                    maxLength={500}
                    rows={3}
                    onChange={(event) => setRemarks(event.target.value)}
                    className="mt-2 w-full rounded-md border bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-primary"
                />
            </label>
        </ConfirmSubmitDialog>
    );
}
