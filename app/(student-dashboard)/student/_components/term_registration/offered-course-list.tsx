"use client";

import { useState } from "react";
import {
    BookOpen,
    Check,
    Layers,
    Lock,
    Search,
    SearchX,
    X,
} from "lucide-react";

import { IOfferedCourse } from "@/types/offered-course.types";
import { Button } from "@/components/ui/button";

interface Props {
    courses: IOfferedCourse[];
    selectedCourseIds: string[];
    onToggle: (courseId: string) => void;
    onSelectAllOptional?: () => void;
    onClearOptional?: () => void;
    isLoading?: boolean;
}

// Selection works on the OFFERED course id (`item.id`), not `course.id`.
const getOfferedCourseId = (item: IOfferedCourse): string => item.id ?? "";

function CourseSkeleton() {
    return (
        <div className="animate-pulse space-y-3">
            {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl border border-border p-4">
                    <div className="size-6 rounded-lg bg-slate-200" />
                    <div className="flex-1 space-y-2">
                        <div className="h-4 w-32 rounded bg-slate-200" />
                        <div className="h-3 w-56 rounded bg-muted" />
                    </div>
                    <div className="h-8 w-20 rounded-lg bg-muted" />
                </div>
            ))}
        </div>
    );
}

export default function OfferedCourseList({
    courses,
    selectedCourseIds,
    onToggle,
    onSelectAllOptional,
    onClearOptional,
    isLoading,
}: Props) {
    const [search, setSearch] = useState("");

    if (isLoading) return <CourseSkeleton />;

    if (!courses.length) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/50 px-6 py-12 text-center">
                <BookOpen className="mb-3 size-9 text-slate-300" />
                <p className="text-sm font-semibold text-foreground">
                    No offered courses found
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                    There are no courses offered for this discipline, year and term yet.
                    Try a different combination.
                </p>
            </div>
        );
    }

    const query = search.trim().toLowerCase();
    const visibleCourses = query
        ? courses.filter(
            (item) =>
                item.course.courseCode?.toLowerCase().includes(query) ||
                item.course.title?.toLowerCase().includes(query)
        )
        : courses;

    const optionalCourses = courses.filter((item) => !item.isCompulsory);
    const selectedOptionalCount = optionalCourses.filter((item) =>
        selectedCourseIds.includes(getOfferedCourseId(item))
    ).length;
    const compulsoryCount = courses.length - optionalCourses.length;

    const totalCredits = courses
        .filter((item) => selectedCourseIds.includes(getOfferedCourseId(item)))
        .reduce((sum, item) => sum + (Number(item.course.credit) || 0), 0);

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by course code or title"
                        aria-label="Search courses"
                        className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-9 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-brand/20"
                    />
                    {search && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setSearch("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground/70 hover:bg-muted hover:text-foreground"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-primary/10 px-3 py-1.5 text-primary">
                        {compulsoryCount} compulsory
                    </span>
                    <span className="rounded-full bg-orange-50 px-3 py-1.5 text-accent-foreground">
                        {selectedOptionalCount} / {optionalCourses.length} optional
                    </span>

                    {optionalCourses.length > 0 && onSelectAllOptional && (
                        <Button variant="outline" size="sm"
                            type="button"
                            onClick={onSelectAllOptional}
                            isDisabled={selectedOptionalCount === optionalCourses.length}
                        >
                            Select all optional
                        </Button>
                    )}
                    {selectedOptionalCount > 0 && onClearOptional && (
                        <Button variant="outline" size="sm"
                            type="button"
                            onClick={onClearOptional}
                        >
                            Clear optional
                        </Button>
                    )}
                </div>
            </div>

            {/* Rows */}
            {visibleCourses.length === 0 ? (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-muted/50 px-6 py-10 text-center">
                    <SearchX className="mb-2 size-8 text-slate-300" />
                    <p className="text-sm font-semibold text-foreground">
                        No courses match &ldquo;{search}&rdquo;
                    </p>
                </div>
            ) : (
                <ul className="space-y-3">
                    {visibleCourses.map((item) => {
                        const offeredId = getOfferedCourseId(item);
                        const compulsory = item.isCompulsory;
                        const checked = selectedCourseIds.includes(offeredId);

                        return (
                            <li key={offeredId}>
                                <label
                                    className={`group relative flex items-center gap-4 overflow-hidden rounded-xl border p-4 pl-5 transition ${compulsory
                                        ? "cursor-not-allowed border-primary/30 bg-secondary"
                                        : checked
                                            ? "cursor-pointer border-primary bg-primary/[0.04] shadow-sm"
                                            : "cursor-pointer border-border bg-card hover:border-border hover:shadow-sm"
                                        }`}
                                >
                                    <span
                                        className={`absolute inset-y-0 left-0 w-1 ${compulsory ? "bg-brand" : "bg-orange-400"
                                            }`}
                                    />

                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        disabled={compulsory}
                                        onChange={() => onToggle(offeredId)}
                                        className="peer sr-only"
                                    />

                                    {/* Custom checkbox */}
                                    <span
                                        aria-hidden
                                        className={`flex size-6 shrink-0 items-center justify-center rounded-lg border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 ${checked
                                            ? "border-primary bg-primary text-white"
                                            : "border-border bg-card text-transparent group-hover:border-primary"
                                            }`}
                                    >
                                        {compulsory ? (
                                            <Lock className="size-3" />
                                        ) : (
                                            <Check className="size-4" />
                                        )}
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-lg bg-primary px-2.5 py-1 font-mono text-xs font-bold text-white">
                                                {item.course.courseCode}
                                            </span>
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${compulsory
                                                    ? "bg-primary/10 text-primary"
                                                    : "bg-orange-50 text-accent-foreground"
                                                    }`}
                                            >
                                                {compulsory ? "Compulsory" : "Optional"}
                                            </span>
                                        </div>

                                        <p className="mt-1.5 break-words text-base font-bold leading-snug text-foreground">
                                            {item.course.title}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 flex-col items-center rounded-lg bg-amber-50 px-3 py-1.5 ring-1 ring-amber-500/30">
                                        <span className="text-xl font-bold leading-none text-amber-600">
                                            {item.course.credit}
                                        </span>
                                        <span className="mt-0.5 text-[10px] font-bold text-amber-700">
                                            {Number(item.course.credit) === 1 ? "Credit" : "Credits"}
                                        </span>
                                    </div>
                                </label>
                            </li>
                        );
                    })}
                </ul>
            )}

            {/* Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
                <span>
                    Selected courses:{" "}
                    <span className="font-bold text-[#008fbe]">{selectedCourseIds.length}</span>
                    <span className="text-muted-foreground/70"> of {courses.length}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <Layers className="size-4 text-amber-600" />
                    Total credits:{" "}
                    <span className="font-bold text-amber-600">{totalCredits}</span>
                </span>
            </div>
        </div>
    );
}