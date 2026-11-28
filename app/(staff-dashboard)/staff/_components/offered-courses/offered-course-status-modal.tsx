"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useOfferedCourseStatusUpdate } from "@/hooks/courses.hook";
import type { IOfferedCourse } from "@/types/offered-course.types"; // adjust path
import { OfferedCourseStatus } from "@/types/course.types";

const STATUS_OPTIONS: { value: OfferedCourseStatus; label: string }[] = [
    { value: "PLANNED", label: "Planned" },
    { value: "OPEN", label: "Open" },
    { value: "IN_PROGRESS", label: "In progress" },
    { value: "COMPLETED", label: "Completed" },
    { value: "CANCELLED", label: "Cancelled" },
];

const STATUS_LABEL: Record<string, string> = Object.fromEntries(
    STATUS_OPTIONS.map((o) => [o.value, o.label]),
);

interface MultipleOfferedCourseStatusModalProps {
    open: boolean;
    onClose: () => void;
    /** The offered courses currently loaded on the page (already filtered). */
    offeredCourses: IOfferedCourse[];
}

export function MultipleOfferedCourseStatusModal({
    open,
    onClose,
    offeredCourses,
}: MultipleOfferedCourseStatusModalProps) {
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [status, setStatus] = useState<OfferedCourseStatus>("OPEN");
    const [search, setSearch] = useState("");

    const { mutate, isPending: isUpdating } = useOfferedCourseStatusUpdate();

    // Field names below are guesses: adjust to your IOfferedCourse type.
    const courses: any[] = offeredCourses;

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return courses;
        return courses.filter(
            (c) =>
                c.course?.title?.toLowerCase().includes(term) ||
                c.course?.courseCode?.toLowerCase().includes(term),
        );
    }, [courses, search]);

    const allVisibleSelected =
        visible.length > 0 && visible.every((c) => selected.has(c.id));

    const toggleOne = (id: string) =>
        setSelected((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });

    const toggleAll = () =>
        setSelected((prev) => {
            const next = new Set(prev);
            if (allVisibleSelected) visible.forEach((c) => next.delete(c.id));
            else visible.forEach((c) => next.add(c.id));
            return next;
        });

    const reset = () => {
        setSelected(new Set());
        setSearch("");
        setStatus("OPEN");
    };

    const handleClose = () => {
        if (isUpdating) return;
        reset();
        onClose();
    };

    const handleSubmit = () => {
        if (selected.size === 0) return;
        mutate(
            { ids: Array.from(selected), status },
            {
                onSuccess: () => {
                    reset();
                    onClose();
                },
            },
        );
    };

    // Close on Escape and lock page scroll while open
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isUpdating) handleClose();
        };

        document.addEventListener("keydown", onKeyDown);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, isUpdating]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="offered-status-title"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b p-5">
                    <div>
                        <h2
                            id="offered-status-title"
                            className="text-lg font-semibold text-[#075477]"
                        >
                            Update Offered Course Status
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Select the courses and choose a status to apply to all of them.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isUpdating}
                        aria-label="Close"
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground disabled:opacity-50"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-4 overflow-hidden p-5">
                    {/* Toolbar */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search by course title or code..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]/40"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(e) =>
                                setStatus(e.target.value as OfferedCourseStatus)
                            }
                            aria-label="New status"
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]/40 sm:w-[170px]"
                        >
                            {STATUS_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={toggleAll}
                            isDisabled={visible.length === 0}
                        >
                            {allVisibleSelected ? "Deselect all" : "Select all"}
                        </Button>
                    </div>

                    {/* Course list */}
                    <div className="max-h-[360px] overflow-y-auto rounded-lg border">
                        {visible.length === 0 ? (
                            <p className="p-6 text-center text-sm text-muted-foreground">
                                No offered courses found.
                            </p>
                        ) : (
                            <ul className="divide-y">
                                {visible.map((c) => (
                                    <li key={c.id}>
                                        <label className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-slate-50">
                                            <input
                                                type="checkbox"
                                                checked={selected.has(c.id)}
                                                onChange={() => toggleOne(c.id)}
                                                className="h-4 w-4 shrink-0 cursor-pointer accent-[#00AEEF]"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">
                                                    {c.course?.title ?? "Untitled course"}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {c.course?.courseCode}
                                                    {c.academicYear ? ` · ${c.academicYear}` : ""}
                                                    {c.academicTerm
                                                        ? ` · ${c.academicTerm?.name ?? c.academicTerm}`
                                                        : ""}
                                                </p>
                                            </div>
                                            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                                {STATUS_LABEL[c.status] ?? c.status}
                                            </span>
                                        </label>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-3 border-t p-5 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm text-muted-foreground">
                        {selected.size} selected
                    </span>

                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={handleClose}
                            isDisabled={isUpdating}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            isDisabled={selected.size === 0 || isUpdating}
                            className={
                                status === "CANCELLED"
                                    ? "bg-red-600 hover:bg-red-700"
                                    : "bg-[#00AEEF] hover:bg-[#0098D1]"
                            }
                        >
                            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Set to {STATUS_LABEL[status]} ({selected.size})
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}