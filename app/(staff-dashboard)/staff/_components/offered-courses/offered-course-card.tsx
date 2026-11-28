"use client";

import Link from "next/link";
import { BookOpen, Eye, GraduationCap, Users } from "lucide-react";

import type { IOfferedCourse } from "@/types/offered-course.types";

import { Badge } from "@/components/ui/badge";


function getStatusVariant(status: string) {
    switch (status) {
        case "ACTIVE":
        case "IN_PROGRESS":
            return "default" as const;
        case "COMPLETED":
            return "secondary" as const;
        case "CANCELLED":
        case "INACTIVE":
            return "destructive" as const;
        default:
            return "outline" as const;
    }
}

function formatStatus(status: string) {
    const clean = status.replaceAll("_", " ").toLowerCase();
    return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/* ---------- layout ---------- */

// Every flexible column is minmax(0, …) so text truncates instead of
// forcing horizontal scroll. Header and rows share this template.
const GRID_COLS =
    "lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.5fr)_minmax(0,1.6fr)_64px_84px_96px_112px_44px]";

function MobileLabel({ children }: { children: React.ReactNode }) {
    return (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground lg:hidden">
            {children}
        </span>
    );
}


export default function OfferedCourseRow({
    offeredCourse,
    href,
}: {
    offeredCourse: IOfferedCourse;
    href: string;
}) {
    const { course, discipline, term } = offeredCourse;
    const instructorCount = offeredCourse.instructorIds?.length ?? 0;

    return (
        <div
            role="row"
            className={`grid grid-cols-2 items-center gap-x-4 gap-y-3 px-5 py-4 transition-colors hover:bg-muted/40 lg:gap-y-0 ${GRID_COLS}`}
        >
            {/* Course */}
            <div
                role="cell"
                className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1"
            >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <BookOpen className="size-5" />
                </div>
                <div className="min-w-0">
                    <p
                        className="truncate text-sm font-semibold"
                        title={course.title}
                    >
                        {course.title}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                        {course.courseCode}
                    </p>
                </div>
            </div>

            {/* Discipline */}
            <div role="cell" className="flex min-w-0 flex-col gap-1">
                <MobileLabel>Discipline</MobileLabel>
                <div className="flex min-w-0 items-center gap-2">
                    <GraduationCap className="hidden size-4 shrink-0 text-muted-foreground lg:block" />
                    <div className="min-w-0">
                        <p
                            className="truncate text-sm font-medium"
                            title={discipline.name}
                        >
                            {discipline.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                            {discipline.code}
                        </p>
                    </div>
                </div>
            </div>

            {/* Term */}
            <div role="cell" className="flex min-w-0 flex-col gap-1">
                <MobileLabel>Term</MobileLabel>
                <div className="min-w-0">
                    <p
                        className="truncate text-sm font-medium"
                        title={`${term.name} — Term ${term.termNo}`}
                    >
                        {term.name} — Term {term.termNo}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {term.academicSession} · {term.year}
                    </p>
                </div>
            </div>

            {/* Credits */}
            <div role="cell" className="flex flex-col gap-1">
                <MobileLabel>Credits</MobileLabel>
                <p className="text-sm font-semibold tabular-nums">
                    {course.credit}
                </p>
            </div>

            {/* Capacity */}
            <div role="cell" className="flex flex-col gap-1">
                <MobileLabel>Capacity</MobileLabel>
                <p className="text-sm tabular-nums">
                    {offeredCourse.capacity ?? (
                        <span className="text-muted-foreground">Not set</span>
                    )}
                </p>
            </div>

            {/* Instructors */}
            <div role="cell" className="flex flex-col gap-1">
                <MobileLabel>Instructors</MobileLabel>
                <p
                    className={`flex items-center gap-1.5 text-sm ${instructorCount ? "" : "text-muted-foreground"
                        }`}
                    title={
                        instructorCount
                            ? `${instructorCount} assigned`
                            : "No instructors assigned"
                    }
                >
                    <Users className="size-4 shrink-0 text-muted-foreground" />
                    <span className="tabular-nums">{instructorCount}</span>
                </p>
            </div>

            {/* Status */}
            <div role="cell" className="flex flex-col items-start gap-1">
                <MobileLabel>Status</MobileLabel>
                <Badge
                    variant={getStatusVariant(offeredCourse.status)}
                    className="whitespace-nowrap"
                >
                    {formatStatus(offeredCourse.status)}
                </Badge>
            </div>

            {/* View details */}
            <div role="cell" className="flex justify-end lg:justify-center">
                <Link
                    href={href}
                    aria-label={`View details of ${course.title}`}
                    title="View details"
                    className="inline-flex size-9 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                    <Eye className="size-4" />
                </Link>
            </div>
        </div>
    );
}

