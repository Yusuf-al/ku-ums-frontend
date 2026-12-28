"use client";

import Link from "next/link";
import { ArrowRight, Building2, GraduationCap, UserRound } from "lucide-react";

import BackButton from "@/components/shared/BackButton";
import LeaderSummary from "@/components/shared/organization/leader-summary";
import ProfilePageState from "@/components/shared/profile/profile-page-state";
import SectionCard from "@/components/shared/profile/section-card";
import { Badge } from "@/components/ui/badge";
import { useSchoolProfile } from "@/hooks/school.hooks";
import OrganizationHero from "./organization-hero";

export default function SchoolProfile({ schoolId }: { schoolId: string }) {
    const { data: school, isPending, error, refetch } = useSchoolProfile(schoolId);

    if (!school) {
        return (
            <ProfilePageState
                isPending={isPending}
                error={error}
                onRetry={refetch}
                backHref="/schools"
                backLabel="All schools"
            />
        );
    }

    const { disciplines } = school;

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <BackButton href="/schools">All schools</BackButton>

            <OrganizationHero
                icon={Building2}
                name={school.name}
                badges={
                    <>
                        <Badge>{school.code}</Badge>
                        <Badge variant="secondary">
                            {disciplines.length} {disciplines.length === 1 ? "discipline" : "disciplines"}
                        </Badge>
                    </>
                }
                location={school.location}
                email={school.email}
                phone={school.phone}
            />

            <div className="grid items-start gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:order-last">
                    <SectionCard icon={UserRound} title="Dean">
                        <LeaderSummary leader={school.dean} title="Dean" detailed />
                    </SectionCard>
                </div>

                <div className="space-y-6 xl:col-span-2">
                    {school.description && (
                        <SectionCard icon={Building2} title="About">
                            <p className="text-sm leading-6 whitespace-pre-line">{school.description}</p>
                        </SectionCard>
                    )}

                    <SectionCard icon={GraduationCap} title="Disciplines">
                        {disciplines.length ? (
                            <ul className="divide-y divide-border">
                                {disciplines.map((discipline) => (
                                    <li key={discipline.id} className="py-4 first:pt-0 last:pb-0">
                                        <Link href={`/disciplines/${discipline.id}`} className="group block">
                                            <span className="flex items-center justify-between gap-3">
                                                <span className="font-semibold text-foreground group-hover:text-primary">
                                                    {discipline.name}
                                                </span>
                                                <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                                            </span>
                                            <span className="mt-0.5 block text-xs text-muted-foreground">
                                                Code {discipline.code} · Head: {discipline.head?.name ?? "Vacant"}
                                            </span>
                                            {discipline.description && (
                                                <span className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                                                    {discipline.description}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">No disciplines in this school yet.</p>
                        )}
                    </SectionCard>
                </div>
            </div>
        </main>
    );
}
