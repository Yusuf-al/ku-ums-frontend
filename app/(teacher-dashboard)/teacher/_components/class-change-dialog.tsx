"use client";

import { useState } from "react";
import { CalendarClock, Loader2, Undo2 } from "lucide-react";
import { toast } from "sonner";

import {
    ScheduleDialogShell,
    ScheduleError,
} from "@/app/(staff-dashboard)/staff/_components/class-schedule/schedule-dialog-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useChangeClass, useFreeTimes } from "@/hooks/class-change.hook";
import { shortDate, toDateKey } from "@/lib/class-changes";
import { timeToMinutes } from "@/lib/schedule.utils";
import type { ClassChangeInput } from "@/types/class-change.types";
import type { ClassScheduleItem } from "@/types/schedule.types";

const NOTE_MAX = 200;
const DAYS_SHOWN = 14;
/** Friday and Saturday, the same days as on the backend */
const WEEKEND = [5, 6];

const DONE: Record<ClassChangeInput["action"], string> = {
    cancel: "Class cancelled",
    move: "Class moved",
    restore: "Class put back",
};

/** The next class days on the calendar, starting today */
const nextClassDays = (now: Date) =>
    Array.from(
        { length: DAYS_SHOWN + 8 },
        (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i),
    )
        .filter((date) => !WEEKEND.includes(date.getDay()))
        .slice(0, DAYS_SHOWN)
        .map(toDateKey);

interface ClassChangeDialogProps {
    /** The weekly class */
    schedule: ClassScheduleItem;
    /** The date of the weekly class, "2027-01-10" */
    date: string;
    onClose: () => void;
}

/** Cancels or moves one class on one date. The weekly schedule stays the same. */
export function ClassChangeDialog({ schedule, date, onClose }: ClassChangeDialogProps) {
    const [now] = useState(() => new Date());
    const change = schedule.changes?.find((item) => item.date === date);
    const isCancelled = change?.status === "CANCELLED";

    const [chosenMode, setMode] = useState<"cancel" | "move">("cancel");
    const mode = isCancelled ? "move" : chosenMode;
    const [note, setNote] = useState("");
    const [newDate, setNewDate] = useState<string | null>(null);
    const [picked, setPicked] = useState<{ startTime: string; roomId: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const free = useFreeTimes(schedule.id, date, mode === "move" ? newDate : null);
    const { mutateAsync, isPending: isSaving } = useChangeClass(schedule.id, date);

    // The list is renewed after a refusal, so a choice that is gone is no longer selected
    const slot = free.data?.times.find((time) => time.startTime === picked?.startTime);
    const room = slot?.rooms.find((option) => option.id === picked?.roomId);

    const today = toDateKey(now);
    const isBeforeStart =
        date > today ||
        (date === today &&
            timeToMinutes(schedule.startTime) > now.getHours() * 60 + now.getMinutes());

    const save = async (input: ClassChangeInput) => {
        setError(null);
        try {
            const { notifiedCount } = await mutateAsync(input);
            toast.success(
                notifiedCount > 0
                    ? `${DONE[input.action]}. ${notifiedCount} ${notifiedCount === 1 ? "person was" : "people were"} alerted`
                    : DONE[input.action],
            );
            onClose();
        } catch (failure) {
            setError(failure instanceof Error ? failure.message : "Could not save. Try again");
        }
    };

    const submit = () => {
        const text = note.trim() || undefined;
        if (mode === "cancel") return save({ action: "cancel", note: text });
        if (!newDate || !slot || !room) return;
        return save({
            action: "move",
            newDate,
            startTime: slot.startTime,
            classroomId: room.id,
            note: text,
        });
    };

    const summary =
        mode === "cancel"
            ? `No class on ${shortDate(date)}`
            : newDate && slot && room
                ? `${shortDate(newDate)}, ${slot.startTime}, room ${room.roomNo}`
                : "Choose a day, a time and a room";

    return (
        <ScheduleDialogShell
            icon={<CalendarClock className="h-5 w-5" />}
            title="Change class"
            description={`${schedule.offeredCourse.course.courseCode} - ${schedule.offeredCourse.course.title}`}
            isSaving={isSaving}
            onClose={onClose}
            footer={
                <>
                    {error && <ScheduleError>{error}</ScheduleError>}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground" aria-live="polite">
                            {summary}
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Button type="button" variant="outline" isDisabled={isSaving} onClick={onClose}>
                                Close
                            </Button>
                            <Button
                                type="button"
                                variant={mode === "cancel" ? "destructive" : "default"}
                                isDisabled={isSaving || (mode === "move" && !room)}
                                onClick={() => void submit()}
                            >
                                {isSaving && <Loader2 className="animate-spin" />}
                                {mode === "cancel" ? "Cancel class and alert students" : "Move class and alert students"}
                            </Button>
                        </div>
                    </div>
                </>
            }
        >
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4">
                <div className="min-w-0 text-sm">
                    <p className="font-semibold text-foreground">
                        {shortDate(date)}, {schedule.startTime} to {schedule.endTime}
                    </p>
                    <p className="text-muted-foreground">
                        Room {schedule.classroom.roomNo}, {schedule.classroom.academicBuilding.name}
                    </p>
                    {change && (
                        <p className="mt-1 break-words font-medium text-amber-800">
                            {isCancelled
                                ? "Cancelled."
                                : `Moved to ${shortDate(change.newDate!)}, ${change.newStartTime}, room ${change.newClassroom?.roomNo}.`}
                            {change.note ? ` ${change.note}` : ""}
                        </p>
                    )}
                </div>
                {change && isBeforeStart && (
                    <Button type="button" variant="outline" size="sm" isDisabled={isSaving} onClick={() => void save({ action: "restore" })}>
                        <Undo2 />
                        Put class back
                    </Button>
                )}
            </div>

            {isCancelled ? (
                <h3 className="font-semibold text-foreground">Or give it a new time</h3>
            ) : (
                <div role="group" aria-label="What to do" className="grid grid-cols-2 gap-2">
                    <Choice isSelected={mode === "cancel"} isDisabled={isSaving} onSelect={() => setMode("cancel")}>
                        Cancel class
                    </Choice>
                    <Choice isSelected={mode === "move"} isDisabled={isSaving} onSelect={() => setMode("move")}>
                        Move class
                    </Choice>
                </div>
            )}

            {mode === "move" && (
                <>
                    <ChoiceGroup label="New day">
                        {nextClassDays(now).map((day) => (
                            <Choice
                                key={day}
                                isSelected={day === newDate}
                                isDisabled={isSaving}
                                onSelect={() => {
                                    setNewDate(day);
                                    setPicked(null);
                                    setError(null);
                                }}
                            >
                                {day === today ? "Today" : shortDate(day)}
                            </Choice>
                        ))}
                    </ChoiceGroup>

                    {newDate && (
                        <ChoiceGroup label="Free times" hint="You, all your students and a room are free.">
                            {free.isPending ? (
                                <p role="status" className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
                                    <Loader2 className="size-4 animate-spin" />
                                    Looking for free times...
                                </p>
                            ) : free.isError ? (
                                <ScheduleError>{free.error.message}</ScheduleError>
                            ) : free.data.times.length === 0 ? (
                                <p className="text-sm font-medium text-amber-800">
                                    {free.data.reason ?? "No free time on this day"}. Choose another day.
                                </p>
                            ) : (
                                free.data.times.map((time) => (
                                    <Choice
                                        key={time.startTime}
                                        isSelected={time.startTime === slot?.startTime}
                                        isDisabled={isSaving}
                                        onSelect={() => setPicked({ startTime: time.startTime, roomId: time.rooms[0].id })}
                                    >
                                        {time.startTime}
                                    </Choice>
                                ))
                            )}
                        </ChoiceGroup>
                    )}

                    {slot && (
                        <ChoiceGroup label="Room">
                            {slot.rooms.map((option) => (
                                <Choice
                                    key={option.id}
                                    isSelected={option.id === room?.id}
                                    isDisabled={isSaving}
                                    onSelect={() => setPicked({ startTime: slot.startTime, roomId: option.id })}
                                >
                                    {option.roomNo}, {option.academicBuilding.name}
                                </Choice>
                            ))}
                        </ChoiceGroup>
                    )}
                </>
            )}

            <div className="space-y-2">
                <Label htmlFor="class-change-note">Note for the students (optional)</Label>
                <Textarea
                    id="class-change-note"
                    value={note}
                    maxLength={NOTE_MAX}
                    disabled={isSaving}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder={mode === "cancel" ? "For example: I am at a conference" : "For example: bring your lab report"}
                />
                <p className="text-xs text-muted-foreground">
                    Only this date changes. The weekly schedule stays the same.
                </p>
            </div>
        </ScheduleDialogShell>
    );
}

function ChoiceGroup({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div role="group" aria-label={label} className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{label}</p>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <div className="flex flex-wrap gap-2">{children}</div>
        </div>
    );
}

function Choice({
    isSelected,
    isDisabled,
    onSelect,
    children,
}: {
    isSelected: boolean;
    isDisabled: boolean;
    onSelect: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            aria-pressed={isSelected}
            disabled={isDisabled}
            onClick={onSelect}
            className={`rounded-lg border px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60 ${isSelected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-muted"
                }`}
        >
            {children}
        </button>
    );
}
