"use client"

import TermList from "@/app/(staff-dashboard)/staff/_components/view-term/term-list";
import { useTerms } from "@/hooks/term.hook";
import type { ITerm } from "@/types/term.types";

export default function ViewTermPage() {
    const { data: response, isLoading } = useTerms();

    const terms: ITerm[] = Array.isArray(response) ? response : response?.data ?? [];

    if (isLoading) return <p>Loading...</p>;

    return (
        <main className="container mx-auto space-y-6 p-4 md:p-6">
            <TermList terms={terms} isSuperAdmin />
        </main>
    );
}