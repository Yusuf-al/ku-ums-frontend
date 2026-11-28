"use client";

import { useState } from "react";
import { Loader2, Pencil, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { TIME_SLOTS } from "@/lib/utils";
import { useAcademicBuildings, useClassrooms } from "@/hooks/classroom.hook";
import { useUpdateClassSchedule } from "@/hooks/cs.hooks";
import type { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types";
import { IUpdateClassSchedulePayload } from "@/types/cs.types";
// adjust path

const dayOptions: DayOfWeek[] = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];

const selectClass =
    "h-11 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-[#00aeef] focus:ring-2 focus:ring-[#00aeef]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

interface EditClassScheduleDialogProps {
    schedule: ClassScheduleItem;
    onClose: () => void;
}

export function EditClassScheduleDialog({
    schedule,
    onClose,
}: EditClassScheduleDialogProps) {
    const { mutateAsync: updateSchedule, isPending } = useUpdateClassSchedule();

    const { data: buildingsResponse, isPending: buildingsLoading } =
        useAcademicBuildings();
    const { data: classroomsResponse, isPending: classroomsLoading } =
        useClassrooms();

    const buildings = buildingsResponse?.data ?? [];
    const allClassrooms = classroomsResponse?.data ?? [];

    const [day, setDay] = useState<DayOfWeek>(schedule.day as DayOfWeek);
    const [startTime, setStartTime] = useState(schedule.startTime);
    const [endTime, setEndTime] = useState(schedule.endTime);
    const [classroomId, setClassroomId] = useState(schedule.classroom.id);

    // null = the user hasn't touched the building, so use the current room's building
    const [pickedBuildingId, setPickedBuildingId] = useState<string | null>(null);

    const currentRoom = allClassrooms.find(
        (room: any) => room.id === schedule.classroom.id,
    );
    const buildingId: string =
        pickedBuildingId ?? currentRoom?.academicBuilding?.id ?? "";

    const rooms = buildingId
        ? allClassrooms.filter((room: any) => room.academicBuilding.id === buildingId)
        : [];

    const handleClose = () => {
        if (!isPending) onClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!startTime || !endTime || !classroomId) {
            return toast.error("Please fill in all fields");
        }
        if (TIME_SLOTS.indexOf(endTime) <= TIME_SLOTS.indexOf(startTime)) {
            return toast.error("End time must be after start time");
        }

        // Send only what changed
        const payload: IUpdateClassSchedulePayload = {
            ...(day !== schedule.day && { day }),
            ...(classroomId !== schedule.classroom.id && { classroomId }),
            ...(startTime !== schedule.startTime && { startTime }),
            ...(endTime !== schedule.endTime && { endTime }),
        };

        if (Object.keys(payload).length === 0) {
            toast.info("No changes to save");
            return onClose();
        }

        try {
            await updateSchedule({ classScheduleId: schedule.id, payload });
            toast.success("Class schedule updated successfully");
            onClose();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update class schedule",
            );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#00aeef]/10 p-2.5">
                            <Pencil className="h-5 w-5 text-[#00aeef]" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Update Class Schedule
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                {schedule.offeredCourse.course.courseCode} –{" "}
                                {schedule.offeredCourse.course.title}
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleClose}
                        isDisabled={isPending}
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    <div className="space-y-2">
                        <Label htmlFor="edit-day">Class Day</Label>
                        <select
                            id="edit-day"
                            value={day}
                            onChange={(e) => setDay(e.target.value as DayOfWeek)}
                            className={selectClass}
                        >
                            {dayOptions.map((d) => (
                                <option key={d} value={d}>
                                    {d}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="edit-start">Start Time</Label>
                            <select
                                id="edit-start"
                                value={startTime}
                                onChange={(e) => {
                                    setStartTime(e.target.value);
                                    // Reset the end time if it is no longer after the start
                                    if (
                                        TIME_SLOTS.indexOf(endTime) <=
                                        TIME_SLOTS.indexOf(e.target.value)
                                    ) {
                                        setEndTime("");
                                    }
                                }}
                                className={selectClass}
                            >
                                <option value="">Select start time</option>
                                {TIME_SLOTS.slice(0, -1).map((time) => (
                                    <option key={time} value={time}>
                                        {time}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-end">End Time</Label>
                            <select
                                id="edit-end"
                                value={endTime}
                                disabled={!startTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className={selectClass}
                            >
                                <option value="">Select end time</option>
                                {TIME_SLOTS.filter(
                                    (time) =>
                                        TIME_SLOTS.indexOf(time) >
                                        TIME_SLOTS.indexOf(startTime),
                                ).map((time) => (
                                    <option key={time} value={time}>
                                        {time}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="edit-building">Building</Label>
                        <select
                            id="edit-building"
                            value={buildingId}
                            disabled={buildingsLoading}
                            onChange={(e) => {
                                setPickedBuildingId(e.target.value);
                                setClassroomId(""); // the old room belongs to another building
                            }}
                            className={selectClass}
                        >
                            <option value="">
                                {buildingsLoading ? "Loading buildings..." : "Select a building"}
                            </option>
                            {buildings.map((b: any) => (
                                <option key={b.id} value={b.id}>
                                    {b.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="edit-room">Classroom</Label>
                        <select
                            id="edit-room"
                            value={classroomId}
                            disabled={!buildingId || classroomsLoading}
                            onChange={(e) => setClassroomId(e.target.value)}
                            className={selectClass}
                        >
                            <option value="">
                                {!buildingId
                                    ? "Select a building first"
                                    : rooms.length === 0
                                        ? "No classrooms in this building"
                                        : "Select a classroom"}
                            </option>
                            {rooms.map((room: any) => (
                                <option key={room.id} value={room.id}>
                                    {room.roomNo}
                                    {room.floorNo === 0
                                        ? " · Ground Floor"
                                        : ` · Floor ${room.floorNo}`}
                                    {room.capacity ? ` · Capacity ${room.capacity}` : ""}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 border-t pt-5">
                        <Button
                            type="button"
                            variant="outline"
                            isDisabled={isPending}
                            onClick={handleClose}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            isDisabled={isPending}
                            className="gap-2 bg-[#00aeef] hover:bg-[#0096ce]"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}