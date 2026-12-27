
"use client";

import { useState } from "react";
import { CalendarDays, Search } from "lucide-react";
import type { ITerm } from "@/types/term.types";
import CompleteTermDialog from "./complete-term-dialog";
import TermCard from "./term-card";
import UpdateTermDialog from "./update-term-dialog";

export default function TermList({
    terms,
    isSuperAdmin = false,
}: {
    terms: ITerm[];
    /** Only super admins can update, cancel and complete terms */
    isSuperAdmin?: boolean;
}) {
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [completingId, setCompletingId] = useState<string | null>(null);
    const [search, setSearch] = useState("");

    // Looked up by id, so the dialogs always show the latest data
    const updatingTerm = terms.find((term) => term.id === updatingId);
    const completingTerm = terms.find((term) => term.id === completingId);

    const keyword = search.trim().toLowerCase();
    const visibleTerms = terms.filter((term) =>
        [term.name, term.academicSession, term.year, term.status?.replaceAll("_", " ")]
            .join(" ")
            .toLowerCase()
            .includes(keyword),
    );

    return (
        <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        {isSuperAdmin ? "Term Management" : "Academic Terms"}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {isSuperAdmin
                            ? "View academic terms and manage their schedules."
                            : "View academic terms and their schedules."}
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <CalendarDays className="size-4 text-muted-foreground" />
                    <span>{terms.length} terms</span>
                </div>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by term, session, year or status..."
                    className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
            </div>

            {visibleTerms.length === 0 ? (
                <div className="rounded-xl border border-dashed px-6 py-12 text-center">
                    <CalendarDays className="mx-auto size-10 text-muted-foreground" />
                    <h2 className="mt-3 font-semibold">No terms found</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {terms.length === 0
                            ? "No academic terms have been created yet."
                            : "Try another search term."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-5 xl:grid-cols-2">
                    {visibleTerms.map((term) => (
                        <TermCard
                            key={term.id}
                            term={term}
                            onUpdate={
                                isSuperAdmin
                                    ? (item) => setUpdatingId(item.id)
                                    : undefined
                            }
                            onComplete={
                                isSuperAdmin
                                    ? (item) => setCompletingId(item.id)
                                    : undefined
                            }
                        />
                    ))}
                </div>
            )}

            {updatingTerm && (
                <UpdateTermDialog
                    key={updatingTerm.id}
                    term={updatingTerm}
                    open={true}
                    canCancel={isSuperAdmin}
                    onOpenChange={(open) => {
                        if (!open) setUpdatingId(null);
                    }}
                />
            )}

            {completingTerm && (
                <CompleteTermDialog
                    term={completingTerm}
                    onClose={() => setCompletingId(null)}
                />
            )}
        </section>
    );
}
