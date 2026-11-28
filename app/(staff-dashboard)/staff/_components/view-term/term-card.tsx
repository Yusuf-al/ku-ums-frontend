
"use client";

import { CalendarDays, Pencil, CheckCircle2 } from "lucide-react";

import TermStatusBadge from "./term-status-badge";
import { ITerm, TermStatus } from "@/types/term.types";
import { formatDate } from "@/lib/formateDate";

interface TermCardProps {
    term: ITerm;
    onUpdate: (term: ITerm) => void;
}




export default function TermCard({ term, onUpdate }: TermCardProps) {
    return (
        <article className="rounded-xl border bg-card p-5 shadow-sm transition hover:shadow-md">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold">
                            {term.name}
                        </h2>

                        {term.isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                <CheckCircle2 className="size-3.5" />
                                Current
                            </span>
                        )}
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Academic Session: {term.academicSession}
                    </p>
                </div>

                <TermStatusBadge status={term.status as TermStatus} />
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <InfoItem
                    label="Term Period"
                    value={`${formatDate(term.startDate)} – ${formatDate(term.endDate)}`}
                />

                <InfoItem
                    label="Registration Period"
                    value={`${formatDate(term.registrationStart)} – ${formatDate(term.registrationEnd)}`}
                />

                <InfoItem
                    label="Academic Year"
                    value={String(term.year)}
                />

                <InfoItem
                    label="Term Number"
                    value={`Term ${term.termNo}`}
                />
            </div>

            <div className="mt-5 flex justify-end border-t pt-4">
                <button
                    type="button"
                    onClick={() => onUpdate(term)}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                >
                    <Pencil className="size-4" />
                    Update Term
                </button>
            </div>
        </article>
    );
}

function InfoItem({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
                {label}
            </p>
            <p className="mt-1 break-words text-sm font-medium">
                {value}
            </p>
        </div>
    );
}
