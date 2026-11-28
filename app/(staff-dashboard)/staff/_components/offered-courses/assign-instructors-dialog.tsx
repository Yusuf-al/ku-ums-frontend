"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Loader2, Search, UserPlus, UsersRound, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useTeachers } from "@/hooks/teacher.hook";

import type { ITeacherProfile } from "@/types/teacher.types";
import { useAssignTeachersToOfferedCourse, useSingleOfferedCourse } from "@/hooks/courses.hook";
import { getDesignationLabel, getInitials } from "../../dashboard/offered-courses/offered-course-utils";



interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    offeredCourseId: string;
    disciplineId: string;
    disciplineName: string;
    /** Teachers that are already instructors (hidden from the list) */
    assignedTeacherIds: string[];
}

export default function AssignInstructorsDialog({
    open,
    onOpenChange,
    offeredCourseId,
    disciplineId,
    disciplineName,
    assignedTeacherIds,
}: Props) {
    const router = useRouter();

    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<string[]>([]);

    // Teachers of the same discipline as the offered course.
    // (the server filter is the main one; the client filter below is a safety net)
    const { data, isPending, isError } = useTeachers({ discipline: disciplineName });
    const { mutateAsync: assignTeachers, isPending: isAssigning } =
        useAssignTeachersToOfferedCourse(offeredCourseId);
    const { data: offeredCourse } = useSingleOfferedCourse(offeredCourseId)


    const teachers: ITeacherProfile[] = data?.data?.data ?? [];


    const availableTeachers = useMemo(() => {
        const assigned = new Set(assignedTeacherIds);
        const query = search.trim().toLowerCase();

        return teachers
            .filter((teacher) => teacher.discipline.name === `${disciplineName} Discipline`)
            .filter((teacher) => !assigned.has(teacher.id))
            .filter((teacher) => {
                if (!query) return true;

                return (
                    teacher.user.name.toLowerCase().includes(query) ||
                    teacher.user.email.toLowerCase().includes(query) ||
                    String(teacher.employeeOId ?? "").toLowerCase().includes(query)
                );
            });
    }, [teachers, assignedTeacherIds, disciplineId, search]);

    // Reset state each time the dialog opens
    useEffect(() => {
        if (open) {
            setSearch("");
            setSelected([]);
        }
    }, [open]);

    // Close on Escape
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !isAssigning) onOpenChange(false);
        };

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, isAssigning, onOpenChange]);

    if (!open) return null;

    const toggle = (teacherId: string) =>
        setSelected((current) =>
            current.includes(teacherId)
                ? current.filter((id) => id !== teacherId)
                : [...current, teacherId]
        );

    const handleSubmit = async () => {
        if (selected.length === 0) return;

        try {
            await assignTeachers({ teacherIds: selected });

            toast.success(
                `${selected.length} instructor${selected.length > 1 ? "s" : ""} added.`
            );

            onOpenChange(false);
            router.refresh(); // re-fetch the server component with the new instructors
        } catch (error) {
            console.error("Assign instructors error:", error);
            toast.error("Failed to add instructors.");
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isAssigning) {
                    onOpenChange(false);
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="assign-instructors-title"
                className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b bg-gradient-to-r from-cyan-50 to-transparent px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-cyan-700 text-white shadow-sm">
                            <UserPlus className="size-5" />
                        </div>

                        <div>
                            <h2
                                id="assign-instructors-title"
                                className="text-lg font-semibold leading-tight"
                            >
                                Add Instructors
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Teachers from {disciplineName}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={isAssigning}
                        className="rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
                        aria-label="Close dialog"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                {/* Search */}
                <div className="border-b px-6 py-3">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name, email or employee ID"
                            className="pl-9"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="min-h-[200px] flex-1 overflow-y-auto p-3">
                    {isPending ? (
                        <div className="flex h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />
                            Loading teachers...
                        </div>
                    ) : isError ? (
                        <div className="flex h-48 items-center justify-center text-sm text-destructive">
                            Could not load teachers.
                        </div>
                    ) : availableTeachers.length === 0 ? (
                        <div className="flex h-48 flex-col items-center justify-center text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                <UsersRound className="size-5" />
                            </div>
                            <p className="mt-3 text-sm font-semibold text-slate-700">
                                {search ? "No matching teachers" : "No teachers available"}
                            </p>
                            <p className="mt-1 max-w-xs text-xs text-slate-500">
                                {search
                                    ? "Try a different search term."
                                    : "All teachers of this discipline are already assigned."}
                            </p>
                        </div>
                    ) : (
                        <ul className="space-y-1.5">
                            {availableTeachers.map((teacher) => {
                                const isSelected = selected.includes(teacher.id);

                                return (
                                    <li key={teacher.id}>
                                        <button
                                            type="button"
                                            onClick={() => toggle(teacher.id)}
                                            aria-pressed={isSelected}
                                            className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${isSelected
                                                ? "border-cyan-500 bg-cyan-50"
                                                : "border-transparent hover:bg-slate-50"
                                                }`}
                                        >
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E5F7FD] text-xs font-bold text-[#007FAE]">
                                                {getInitials(teacher.user.name)}
                                            </span>

                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-semibold text-slate-800">
                                                    {teacher.user.name}
                                                </span>
                                                <span className="block truncate text-xs text-slate-500">
                                                    {getDesignationLabel(teacher.designation)}
                                                    {teacher.employeeOId && ` · ID ${teacher.employeeOId}`}
                                                </span>
                                            </span>

                                            <span
                                                className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${isSelected
                                                    ? "border-cyan-600 bg-cyan-600 text-white"
                                                    : "border-slate-300 bg-white"
                                                    }`}
                                            >
                                                {isSelected && <Check className="size-3.5" />}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        {selected.length} selected
                    </p>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            isDisabled={isAssigning}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="button"
                            onClick={handleSubmit}
                            isDisabled={isAssigning || selected.length === 0}
                        >
                            {isAssigning ? (
                                <>
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                <>
                                    <UserPlus className="mr-2 size-4" />
                                    Add{selected.length > 0 ? ` (${selected.length})` : ""}
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}