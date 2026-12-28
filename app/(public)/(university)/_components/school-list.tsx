"use client";

import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";

import LeaderSummary from "@/components/shared/organization/leader-summary";
import ProfilePageState from "@/components/shared/profile/profile-page-state";
import { Card, CardContent } from "@/components/ui/card";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { useSchools } from "@/hooks/school.hooks";
import { toSortedList } from "@/lib/organization.utils";
import type { IDiscipline, ISchool } from "@/types/organization.types";

export default function SchoolList() {
    const schoolQuery = useSchools();
    const disciplineQuery = useDisciplines();
    const error = schoolQuery.error ?? disciplineQuery.error;

    if (error || schoolQuery.isPending || disciplineQuery.isPending) {
        return (
            <ProfilePageState
                isPending={!error}
                error={error}
                onRetry={() => {
                    schoolQuery.refetch();
                    disciplineQuery.refetch();
                }}
            />
        );
    }

    const schools = toSortedList<ISchool>(schoolQuery.data?.data);
    const disciplines = toSortedList<IDiscipline>(disciplineQuery.data?.data);

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Schools and Disciplines</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {schools.length} schools, {disciplines.length} disciplines
                </p>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-2">
                {schools.map((school) => (
                    <Card key={school.id} className="gap-0 py-0">
                        <CardContent className="p-5 sm:p-6">
                            <Link href={`/schools/${school.id}`} className="group flex items-center gap-3">
                                <span className="rounded-xl bg-secondary p-2.5 text-primary">
                                    <Building2 className="size-5" />
                                </span>
                                <h2 className="min-w-0 font-bold text-foreground group-hover:text-primary">
                                    {school.name}
                                </h2>
                                <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                            </Link>

                            <div className="mt-4 rounded-lg bg-muted/50 p-3">
                                <LeaderSummary leader={school.dean} title="Dean" />
                            </div>

                            <ul className="mt-4 flex flex-wrap gap-2">
                                {disciplines
                                    .filter(({ schoolId }) => schoolId === school.id)
                                    .map(({ id, name }) => (
                                        <li key={id}>
                                            <Link
                                                href={`/disciplines/${id}`}
                                                className="inline-block rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground hover:border-primary hover:text-primary"
                                            >
                                                {name}
                                            </Link>
                                        </li>
                                    ))}
                            </ul>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </main>
    );
}
