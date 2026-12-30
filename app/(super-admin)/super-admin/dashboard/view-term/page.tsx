"use client"

import TermList from "@/app/(staff-dashboard)/staff/_components/view-term/term-list";
import LoadingScreen from "@/components/shared/LoadingScreen";
import { useTerms } from "@/hooks/term.hook";
import type { ITerm } from "@/types/term.types";

export default function ViewTermPage() {
    const { data: response, isLoading } = useTerms();

    const terms: ITerm[] = Array.isArray(response) ? response : response?.data ?? [];

    if (isLoading) return <LoadingScreen inline message="Loading terms..." />;

    return (
        <main className="space-y-6">
            <TermList terms={terms} isSuperAdmin />
        </main>
    );
}