"use client";

import { useState } from "react";
import { CalendarDays, Clock, MapPin, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
// import ConfirmSubmitDialog from "@/components/shared/confirm-submit-dialog"; // adjust path
import { useDeleteClassSchedule } from "@/hooks/cs.hooks";
import type { ClassScheduleItem } from "@/types/schedule.types";
import { EditClassScheduleDialog } from "./edit-class-schedule-dialog"; // adjust path
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { formatStatus } from "@/lib/formatStatus";

interface ClassScheduleTableProps {
    schedules: ClassScheduleItem[];
    isLoading: boolean;
}

const dayOrder = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];

export function ClassScheduleTable({
    schedules,
    isLoading,
}: ClassScheduleTableProps) {
    const [editing, setEditing] = useState<ClassScheduleItem | null>(null);
    const [deleting, setDeleting] = useState<ClassScheduleItem | null>(null);

    const { mutateAsync: deleteSchedule, isPending: isDeleting } =
        useDeleteClassSchedule();

    const handleDelete = async () => {
        if (!deleting) return;

        try {
            await deleteSchedule(deleting.id);
            toast.success("Class schedule deleted successfully");
            setDeleting(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete class schedule",
            );
            setDeleting(null);
        }
    };

    if (isLoading) {
        return (
            <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
                Loading class schedules...
            </div>
        );
    }

    if (!schedules.length) {
        return (
            <div className="rounded-xl border bg-card px-6 py-16 text-center">
                <CalendarDays className="mx-auto h-12 w-12 text-slate-300" />
                <h3 className="mt-4 font-semibold text-foreground">
                    No class schedules found
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Create a new schedule to get started.
                </p>
            </div>
        );
    }

    const sortedSchedules = [...schedules].sort((a, b) => {
        const dayDifference = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
        if (dayDifference !== 0) return dayDifference;
        return a.startTime.localeCompare(b.startTime);
    });

    return (
        <>
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-sm">
                        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                            <tr>
                                <th className="px-5 py-4">Course</th>
                                <th className="px-5 py-4">Day</th>
                                <th className="px-5 py-4">Class Time</th>
                                <th className="px-5 py-4">Classroom</th>
                                <th className="px-5 py-4">Building</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-border">
                            {sortedSchedules.map((schedule) => (
                                <tr
                                    key={schedule.id}
                                    className="transition-colors hover:bg-muted/50"
                                >
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-primary">
                                            {schedule.offeredCourse.course.courseCode}
                                        </p>
                                        <p className="mt-1 max-w-[230px] text-sm text-foreground">
                                            {schedule.offeredCourse.course.title}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {schedule.offeredCourse.course.credit} Credits
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 font-medium text-primary">
                                            <CalendarDays className="h-3.5 w-3.5" />
                                            {formatStatus(schedule.day)}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-2 text-foreground">
                                            <Clock className="h-4 w-4 text-highlight" />
                                            <span className="whitespace-nowrap">
                                                {schedule.startTime} – {schedule.endTime}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="font-medium text-foreground">
                                            Room {schedule.classroom.roomNo}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Floor {schedule.classroom.floorNo}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-start gap-2">
                                            <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium text-foreground">
                                                    {schedule.classroom.academicBuilding.name}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {schedule.classroom.academicBuilding.location}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${schedule.isActive === false
                                                ? "bg-muted text-muted-foreground"
                                                : "bg-emerald-50 text-emerald-700"
                                                }`}
                                        >
                                            {schedule.isActive === false ? "Inactive" : "Active"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label="Update class schedule"
                                                onClick={() => setEditing(schedule)}
                                            >
                                                <Pencil className="text-primary" />
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label="Delete class schedule"
                                                onClick={() => setDeleting(schedule)}
                                            >
                                                <Trash2 className="text-red-500" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="border-t bg-muted/50 px-5 py-3 text-xs text-muted-foreground">
                    Showing {schedules.length} class schedule(s)
                </div>
            </div>

            {editing && (
                <EditClassScheduleDialog
                    key={editing.id}
                    schedule={editing}
                    onClose={() => setEditing(null)}
                />
            )}

            <ConfirmSubmitDialog
                open={!!deleting}
                onOpenChange={(open) => !open && setDeleting(null)}
                onConfirm={handleDelete}
                isLoading={isDeleting}
                title="Delete class schedule"
                description={
                    deleting
                        ? `Delete the ${deleting.day} ${deleting.startTime} – ${deleting.endTime} class for ${deleting.offeredCourse.course.courseCode}? This cannot be undone.`
                        : ""
                }
                confirmText="Yes, delete"
            />
        </>
    );
}