"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAcademicBuildings, useClassrooms } from "@/hooks/classroom.hook";
import { useDraftClassSchedule } from "@/hooks/cs.hooks";
import { floorName, getScheduleError } from "@/lib/schedule.conflicts";
import type { IAcademicBuilding, IClassroom } from "@/types/classroom.types";
import type { IScheduleDraft } from "@/types/cs.types";

import { AutoScheduleReview } from "./auto-schedule-review";
import { ScheduleDialogShell, ScheduleError } from "./schedule-dialog-shell";
import { scheduleSelectClass } from "./schedule-slot-fields";

export function AutoScheduleDialog() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button variant="outline" onClick={() => setOpen(true)}>
                <Sparkles />
                Create all automatically
            </Button>
            {open && <AutoSchedule onClose={() => setOpen(false)} />}
        </>
    );
}

/** Building and floor first, then the draft that staff check and save */
function AutoSchedule({ onClose }: { onClose: () => void }) {
    const [buildingId, setBuildingId] = useState("");
    // In the order of choosing: the first one is the primary floor
    const [floors, setFloors] = useState<number[]>([]);
    const [draft, setDraft] = useState<IScheduleDraft | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { mutateAsync: makeDraft, isPending } = useDraftClassSchedule();
    const { data: buildingsResponse, isPending: buildingsLoading } =
        useAcademicBuildings();
    const { data: classroomsResponse, isPending: roomsLoading } =
        useClassrooms();

    const buildings: IAcademicBuilding[] = buildingsResponse?.data ?? [];
    const rooms: IClassroom[] = classroomsResponse?.data ?? [];
    const buildingRooms = rooms.filter(
        (room) =>
            room.academicBuilding.id === buildingId &&
            room.status === "AVAILABLE",
    );
    const roomCount = (floorNo: number) =>
        buildingRooms.filter((room) => room.floorNo === floorNo).length;
    // Every floor of the building, also the ones without an available room
    const buildingFloors = [
        ...new Set(
            rooms
                .filter((room) => room.academicBuilding.id === buildingId)
                .map((room) => room.floorNo),
        ),
    ].sort((a, b) => a - b);

    const toggleFloor = (floorNo: number) => {
        setError(null);
        setFloors((prev) =>
            prev.includes(floorNo)
                ? prev.filter((item) => item !== floorNo)
                : [...prev, floorNo],
        );
    };

    const handleDraft = async () => {
        setError(null);
        try {
            const { data } = await makeDraft({
                buildingId,
                floorNos: floors,
            });
            setDraft(data);
        } catch (failure) {
            setError(getScheduleError(failure));
        }
    };

    if (draft) {
        return (
            <AutoScheduleReview
                draft={draft}
                place={buildings.find((item) => item.id === buildingId)?.name ?? ""}
                floors={floors}
                buildingId={buildingId}
                onBack={() => setDraft(null)}
                onClose={onClose}
                onSaved={(count) => {
                    toast.success(
                        count === 1 ? "Class created" : `${count} classes created`,
                    );
                    onClose();
                }}
            />
        );
    }

    return (
        <ScheduleDialogShell
            icon={<Sparkles className="h-5 w-5" />}
            title="Create all schedules automatically"
            description="Choose where the classes are held. You can check and change everything before it is saved."
            isSaving={isPending}
            onClose={onClose}
            footer={
                <>
                    {error && <ScheduleError>{error}</ScheduleError>}
                    <div className="flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            isDisabled={isPending}
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            isDisabled={isPending || !floors.length}
                            onClick={() => void handleDraft()}
                        >
                            {isPending ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Sparkles />
                            )}
                            {isPending ? "Making the schedule..." : "Make schedule"}
                        </Button>
                    </div>
                </>
            }
        >
            <div className="space-y-2">
                <Label htmlFor="auto-building">Academic building</Label>
                <select
                    id="auto-building"
                    value={buildingId}
                    disabled={isPending || buildingsLoading}
                    onChange={(e) => {
                        setError(null);
                        setBuildingId(e.target.value);
                        setFloors([]);
                    }}
                    className={scheduleSelectClass}
                >
                    <option value="">
                        {buildingsLoading
                            ? "Loading buildings..."
                            : "Select a building"}
                    </option>
                    {buildings.map((building) => (
                        <option key={building.id} value={building.id}>
                            {building.name}
                        </option>
                    ))}
                </select>
            </div>

            <fieldset className="space-y-2" disabled={isPending}>
                <legend className="text-sm font-medium">
                    Floors
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                        The first floor you choose is the primary floor
                    </span>
                </legend>

                {!buildingId || roomsLoading ? (
                    <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
                        {buildingId
                            ? "Loading floors..."
                            : "Select a building to see its floors."}
                    </p>
                ) : !buildingFloors.length ? (
                    <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
                        This building has no classrooms yet.
                    </p>
                ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                        {buildingFloors.map((floorNo) => {
                            const rank = floors.indexOf(floorNo);
                            const count = roomCount(floorNo);
                            return (
                                <label
                                    key={floorNo}
                                    className={`flex items-center gap-3 rounded-lg border p-3 text-sm ${count
                                        ? "cursor-pointer hover:border-primary"
                                        : "cursor-not-allowed opacity-60"
                                        } ${rank >= 0 ? "border-primary ring-1 ring-primary" : ""}`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={rank >= 0}
                                        disabled={!count}
                                        onChange={() => toggleFloor(floorNo)}
                                        className="h-4 w-4 accent-brand"
                                    />
                                    <span className="flex-1">
                                        <span className="block font-medium text-foreground">
                                            {floorName(floorNo)}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {count
                                                ? `${count} available ${count === 1 ? "room" : "rooms"}`
                                                : "No available room"}
                                        </span>
                                    </span>
                                    {rank >= 0 && (
                                        <Badge
                                            variant={rank === 0 ? "default" : "secondary"}
                                        >
                                            {rank === 0 ? "Primary" : `Secondary ${rank}`}
                                        </Badge>
                                    )}
                                </label>
                            );
                        })}
                    </div>
                )}
            </fieldset>

            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>
                    Includes every offered course of your discipline that has no
                    class yet.
                </li>
                <li>
                    Classes are Sunday to Thursday, 9 AM to 5 PM, with a break from
                    1 PM to 2 PM.
                </li>
                <li>
                    A theory course gets one class of 1 hour per credit: 3 credits
                    get three classes, 2 and 1.5 credits get two. A lab gets one
                    class of 2 hours per credit, at most 3 hours.
                </li>
                <li>
                    The primary floor is filled first. The other floors are used, in
                    the order you choose them, when it has no free or suitable room.
                </li>
                <li>Rooms, teachers and students of the same year never clash.</li>
            </ul>
        </ScheduleDialogShell>
    );
}
