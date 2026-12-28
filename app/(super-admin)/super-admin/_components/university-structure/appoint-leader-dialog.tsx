"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useTeachers } from "@/hooks/teacher.hook";
import { formatDesignation } from "@/lib/formatDesignation";
import { getApiError } from "@/lib/profile.utils";

const LIMIT = 20;

interface TeacherOption {
    id: string;
    employeeOId: string;
    designation: string | null;
    user: { name: string };
    discipline: { name: string };
}

interface Props {
    post: "Dean" | "Discipline Head";
    kind: "school" | "discipline";
    /** Name of the school or discipline */
    name: string;
    /** Who holds the post now */
    current: string | null;
    isPending: boolean;
    onSubmit: (teacherId: string) => void;
    onClose: () => void;
}

/** Pick a teacher as dean or head. The server has the final say on who is eligible. */
export default function AppointLeaderDialog({
    post,
    kind,
    name,
    current,
    isPending,
    onSubmit,
    onClose,
}: Props) {
    const [search, setSearch] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [isOwnOnly, setIsOwnOnly] = useState(true);
    const [selected, setSelected] = useState<TeacherOption | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => setSearchTerm(search.trim()), 300);
        return () => clearTimeout(timer);
    }, [search]);

    const { data, isPending: isLoading, error } = useTeachers({
        searchTerm: searchTerm || undefined,
        status: "ACTIVE",
        limit: LIMIT,
        ...(isOwnOnly && { [kind]: name }),
    });
    const teachers: TeacherOption[] = data?.data?.data ?? [];
    const total: number = data?.data?.meta?.total ?? 0;

    return (
        <Dialog
            isOpen
            isDismissable={false}
            isKeyboardDismissDisabled={isPending}
            onOpenChange={(open) => {
                if (!open && !isPending) onClose();
            }}
            className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"
        >
            <DialogHeader className="pr-10">
                <DialogTitle>{current ? `Replace ${post.toLowerCase()}` : `Appoint ${post.toLowerCase()}`}</DialogTitle>
                <DialogDescription>
                    {name}
                    {current && `. ${current} holds this post now and will be replaced.`}
                </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
                <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by name or employee ID"
                    aria-label="Search teachers"
                />
                <label className="flex w-fit items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={isOwnOnly}
                        onChange={(event) => setIsOwnOnly(event.target.checked)}
                        className="size-4 accent-primary"
                    />
                    Only teachers of this {kind}
                </label>

                <div
                    role="radiogroup"
                    aria-label="Teachers"
                    aria-busy={isLoading}
                    className="h-72 divide-y divide-border overflow-y-auto rounded-lg border border-border"
                >
                    {teachers.map((teacher) => (
                        <label
                            key={teacher.id}
                            className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-muted/50 has-checked:bg-secondary"
                        >
                            <input
                                type="radio"
                                name="leader"
                                checked={selected?.id === teacher.id}
                                onChange={() => setSelected(teacher)}
                                className="size-4 accent-primary"
                            />
                            <span className="min-w-0">
                                <span className="block text-sm font-semibold text-foreground">{teacher.user.name}</span>
                                <span className="block text-xs text-muted-foreground">
                                    {[
                                        formatDesignation(teacher.designation ?? undefined),
                                        teacher.discipline.name,
                                        teacher.employeeOId,
                                    ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </span>
                            </span>
                        </label>
                    ))}
                    {!teachers.length && (
                        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                            {isLoading
                                ? "Loading teachers..."
                                : error
                                    ? getApiError(error)
                                    : isOwnOnly
                                        ? `No active teacher found in this ${kind}. Untick the box to see all teachers.`
                                        : "No active teacher found."}
                        </p>
                    )}
                </div>
                {total > LIMIT && (
                    <p className="text-xs text-muted-foreground">
                        Showing {LIMIT} of {total} teachers. Search to find the others.
                    </p>
                )}
                {selected && (
                    <p className="text-sm">
                        Selected: <span className="font-semibold">{selected.user.name}</span>
                    </p>
                )}
            </div>

            <DialogFooter>
                <Button variant="outline" isDisabled={isPending} onClick={onClose}>
                    Cancel
                </Button>
                <Button isDisabled={!selected || isPending} onClick={() => selected && onSubmit(selected.id)}>
                    {isPending && <Loader2 className="animate-spin" />}
                    {current ? "Replace" : "Appoint"}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}
