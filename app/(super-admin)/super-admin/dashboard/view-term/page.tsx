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
        <main className="container mx-auto space-y-6 p-4 md:p-6">
            <TermList terms={terms} isSuperAdmin />
        </main>
    );
}