"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    useRegistrationRequest,
    useUpdateRegistrationStatus,
} from "@/hooks/term.hook";
import { IRegistrationRequest } from "@/types/term.types";

type StatusValue = "APPROVED" | "REJECTED";

interface MultipleStatusModalProps {
    open: boolean;
    onClose: () => void;
}

export function MultipleStatusModal({ open, onClose }: MultipleStatusModalProps) {
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [status, setStatus] = useState<StatusValue>("APPROVED");
    const [search, setSearch] = useState("");

    // Only pending requests need a decision. Raise limit if you have more.
    const { data, isPending } = useRegistrationRequest({
        status: "PENDING",
        page: 1,
        limit: 200,
    });

    const { mutate, isPending: isUpdating } = useUpdateRegistrationStatus();

    const requests: IRegistrationRequest[] = useMemo(() => {
        const payload = (data as any)?.data;
        return Array.isArray(payload) ? payload : (payload?.data ?? []);
    }, [data]);

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return requests;
        return requests.filter(
            (r) =>
                r.student.user.name.toLowerCase().includes(term) ||
                r.student.studentId.toLowerCase().includes(term),
        );
    }, [requests, search]);

    const allVisibleSelected =
        visible.length > 0 && visible.every((r) => selected.has(r.id));

    const toggleOne = (id: string) =>
        setSelected((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });

    const toggleAll = () =>
        setSelected((prev) => {
            const next = new Set(prev);
            if (allVisibleSelected) visible.forEach((r) => next.delete(r.id));
            else visible.forEach((r) => next.add(r.id));
            return next;
        });

    const handleClose = () => {
        if (isUpdating) return;
        setSelected(new Set());
        setSearch("");
        setStatus("APPROVED");
        onClose();
    };

    const handleSubmit = () => {
        if (selected.size === 0) return;
        mutate(
            { ids: Array.from(selected), status },
            {
                onSuccess: () => {
                    setSelected(new Set());
                    setSearch("");
                    setStatus("APPROVED");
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
                aria-labelledby="bulk-status-title"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b p-5">
                    <div>
                        <h2
                            id="bulk-status-title"
                            className="text-lg font-semibold text-[#075477]"
                        >
                            Multiple Registration Status Update
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Select the students and choose a status to apply to all of them.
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
                            <Input
                                placeholder="Search by name or ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as StatusValue)}
                            aria-label="Status"
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]/40 sm:w-[160px]"
                        >
                            <option value="APPROVED">Approve</option>
                            <option value="REJECTED">Reject</option>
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

                    {/* Student list */}
                    <div className="max-h-[360px] overflow-y-auto rounded-lg border">
                        {isPending ? (
                            <div className="flex h-32 items-center justify-center">
                                <Loader2 className="h-6 w-6 animate-spin text-[#00AEEF]" />
                            </div>
                        ) : visible.length === 0 ? (
                            <p className="p-6 text-center text-sm text-muted-foreground">
                                No pending registration requests found.
                            </p>
                        ) : (
                            <ul className="divide-y">
                                {visible.map((r) => (
                                    <li key={r.id}>
                                        <label className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-slate-50">
                                            <input
                                                type="checkbox"
                                                checked={selected.has(r.id)}
                                                onChange={() => toggleOne(r.id)}
                                                className="h-4 w-4 shrink-0 cursor-pointer accent-[#00AEEF]"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">
                                                    {r.student.user.name}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {r.student.studentId} · {r.student.discipline.name}
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-xs text-muted-foreground">
                                                {r.academicYear} · {r.academicRegTerm}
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
                        <Button variant="outline" onClick={handleClose} isDisabled={isUpdating}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            isDisabled={selected.size === 0 || isUpdating}
                            className={
                                status === "REJECTED"
                                    ? "bg-red-600 hover:bg-red-700"
                                    : "bg-[#00AEEF] hover:bg-[#0098D1]"
                            }
                        >
                            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {status === "APPROVED" ? "Approve" : "Reject"} ({selected.size})
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}