"use client";

import Link from "next/link";
import {
    BookOpen,
    Eye,
    FlaskConical,
    GraduationCap,
    ListChecks,
    Sparkles,
    Target,
    UserRound,
    UsersRound,
} from "lucide-react";

import BackButton from "@/components/shared/BackButton";
import { DataTable, type Column } from "@/components/shared/DataTable";
import LeaderSummary from "@/components/shared/organization/leader-summary";
import ProfilePageState from "@/components/shared/profile/profile-page-state";
import SectionCard from "@/components/shared/profile/section-card";
import { Badge } from "@/components/ui/badge";
import { useDisciplineProfile } from "@/hooks/discipline.hooks";
import type { IDisciplineOverview, IProgram } from "@/types/organization.types";
import OrganizationHero from "./organization-hero";

const HANDBOOK = "Student Handbook 2026";

const FACULTY: [keyof IDisciplineOverview["faculty"], string][] = [
    ["professor", "Professor"],
    ["associateProfessor", "Associate Professor"],
    ["assistantProfessor", "Assistant Professor"],
    ["lecturer", "Lecturer"],
];

const programColumns: Column<IProgram>[] = [
    {
        key: "name",
        label: "Degree",
        render: ({ name }) => <span className="font-medium text-foreground">{name}</span>,
    },
    { key: "years", label: "Years", accessor: "years", width: "90px" },
    { key: "offeredCredits", label: "Offered credits", accessor: "offeredCredits", width: "140px" },
    { key: "requiredCredits", label: "Required credits", accessor: "requiredCredits", width: "150px" },
];

function BulletList({ items }: { items: string[] }) {
    return (
        <ul className="space-y-3">
            {items.map((item) => (
                <li key={item} className="border-l-2 border-brand pl-3 text-sm leading-6">
                    {item}
                </li>
            ))}
        </ul>
    );
}

function Figures({ items }: { items: [label: string, value: string | number][] }) {
    return (
        <dl className="grid grid-cols-2 gap-3">
            {items.map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse rounded-lg bg-muted/50 p-3.5">
                    <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                    <dd className="text-xl font-bold tabular-nums text-foreground">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export default function DisciplineProfile({ disciplineId }: { disciplineId: string }) {
    const { data: discipline, isPending, error, refetch } = useDisciplineProfile(disciplineId);

    if (!discipline) {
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

    const { school, overview, description } = discipline;
    const faculty: [string, number][] = FACULTY.flatMap(([key, label]) => {
        const count = overview?.faculty[key];
        return count ? [[label, count] as [string, number]] : [];
    });

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <BackButton href={`/schools/${school.id}`}>Back to school</BackButton>

            <OrganizationHero
                icon={GraduationCap}
                name={discipline.name}
                subtitle={
                    <Link href={`/schools/${school.id}`} className="hover:text-primary hover:underline">
                        {school.name}
                    </Link>
                }
                badges={
                    <>
                        <Badge>Code {discipline.code}</Badge>
                        {overview && <Badge variant="secondary">ISCED {overview.iscedCode}</Badge>}
                    </>
                }
                location={null}
                email={discipline.email}
                phone={discipline.phone}
            />

            {/* Phones: head, text, figures. Desktop: head and figures share the right column. */}
            <div className="grid items-start gap-6 xl:grid-cols-3 xl:grid-rows-[auto_1fr]">
                <div className="xl:col-start-3">
                    <SectionCard icon={UserRound} title="Discipline Head">
                        <LeaderSummary leader={discipline.head} title="Discipline Head" detailed />
                    </SectionCard>
                </div>

                <div className="min-w-0 space-y-6 xl:col-span-2 xl:col-start-1 xl:row-span-2 xl:row-start-1">
                    <SectionCard icon={BookOpen} title="Background">
                        <p className="text-sm leading-6 whitespace-pre-line">
                            {description || (
                                <span className="text-muted-foreground">No description has been added yet.</span>
                            )}
                        </p>
                    </SectionCard>

                    {overview && (
                        <>
                            <SectionCard icon={Eye} title="Vision">
                                <p className="text-sm leading-6">{overview.vision}</p>
                            </SectionCard>

                            <SectionCard icon={Target} title="Mission">
                                <BulletList items={overview.mission} />
                            </SectionCard>

                            {overview.objectives.length > 0 && (
                                <SectionCard icon={ListChecks} title="Objectives">
                                    <BulletList items={overview.objectives} />
                                </SectionCard>
                            )}

                            <SectionCard icon={GraduationCap} title="Offered Programs" description={HANDBOOK}>
                                <DataTable
                                    data={overview.programs}
                                    columns={programColumns}
                                    rowKey="name"
                                    minWidth={640}
                                    caption={`Programs of ${discipline.name}`}
                                />
                            </SectionCard>
                        </>
                    )}
                </div>

                {overview && (
                    <div className="space-y-6 xl:col-start-3">
                        <SectionCard icon={Sparkles} title="At a Glance">
                            <BulletList items={overview.highlights} />
                        </SectionCard>

                        <SectionCard icon={UsersRound} title="Faculty Strength" description={HANDBOOK}>
                            <Figures
                                items={[...faculty, ["Students per teacher", overview.studentTeacherRatio]]}
                            />
                        </SectionCard>

                        <SectionCard icon={FlaskConical} title="Facilities" description={HANDBOOK}>
                            <Figures items={overview.facilities.map(({ label, count }) => [label, count])} />
                            {overview.labs.length > 0 && (
                                <p className="mt-4 text-sm leading-6">
                                    <span className="font-semibold">Labs and equipment: </span>
                                    {overview.labs.join(", ")}
                                </p>
                            )}
                        </SectionCard>
                    </div>
                )}
            </div>
        </main>
    );
}
