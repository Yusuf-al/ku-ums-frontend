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
                <div key={i} className="flex items-center gap-4 rounded-xl border border-slate-100 p-4">
                    <div className="size-6 rounded-md bg-slate-200" />
                    <div className="flex-1 space-y-2">
                        <div className="h-4 w-32 rounded bg-slate-200" />
                        <div className="h-3 w-56 rounded bg-slate-100" />
                    </div>
                    <div className="h-8 w-20 rounded-lg bg-slate-100" />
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
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-12 text-center">
                <BookOpen className="mb-3 size-9 text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">
                    No offered courses found
                </p>
                <p className="mt-1 text-xs text-slate-500">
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
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by course code or title"
                        aria-label="Search courses"
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#00AEEF] focus:ring-2 focus:ring-[#00AEEF]/20"
                    />
                    {search && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setSearch("")}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full bg-[#00AEEF]/10 px-3 py-1.5 text-[#0089bb]">
                        {compulsoryCount} compulsory
                    </span>
                    <span className="rounded-full bg-orange-50 px-3 py-1.5 text-[#d66b13]">
                        {selectedOptionalCount} / {optionalCourses.length} optional
                    </span>

                    {optionalCourses.length > 0 && onSelectAllOptional && (
                        <button
                            type="button"
                            onClick={onSelectAllOptional}
                            disabled={selectedOptionalCount === optionalCourses.length}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 transition hover:border-[#00AEEF] hover:text-[#0089bb] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Select all optional
                        </button>
                    )}
                    {selectedOptionalCount > 0 && onClearOptional && (
                        <button
                            type="button"
                            onClick={onClearOptional}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 transition hover:border-red-300 hover:text-red-600"
                        >
                            Clear optional
                        </button>
                    )}
                </div>
            </div>

            {/* Rows */}
            {visibleCourses.length === 0 ? (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-10 text-center">
                    <SearchX className="mb-2 size-8 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-700">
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
                                        ? "cursor-not-allowed border-[#00AEEF]/30 bg-sky-50/70"
                                        : checked
                                            ? "cursor-pointer border-[#00AEEF] bg-[#00AEEF]/[0.04] shadow-sm"
                                            : "cursor-pointer border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                                        }`}
                                >
                                    <span
                                        className={`absolute inset-y-0 left-0 w-1 ${compulsory ? "bg-[#00AEEF]" : "bg-orange-400"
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
                                        className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-[#00AEEF] peer-focus-visible:ring-offset-2 ${checked
                                            ? "border-[#00AEEF] bg-[#00AEEF] text-white"
                                            : "border-slate-300 bg-white text-transparent group-hover:border-[#00AEEF]"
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
                                            <span className="rounded-md bg-[#075477] px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
                                                {item.course.courseCode}
                                            </span>
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${compulsory
                                                    ? "bg-[#00AEEF]/10 text-[#0089bb]"
                                                    : "bg-orange-50 text-[#d66b13]"
                                                    }`}
                                            >
                                                {compulsory ? "Compulsory" : "Optional"}
                                            </span>
                                        </div>

                                        <p className="mt-1.5 break-words text-base font-bold leading-snug text-slate-800">
                                            {item.course.title}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 flex-col items-center rounded-lg bg-amber-50 px-3 py-1.5 ring-1 ring-amber-500/30">
                                        <span className="text-xl font-black leading-none text-amber-600">
                                            {item.course.credit}
                                        </span>
                                        <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700">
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <span>
                    Selected courses:{" "}
                    <span className="font-bold text-[#008fbe]">{selectedCourseIds.length}</span>
                    <span className="text-slate-400"> of {courses.length}</span>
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