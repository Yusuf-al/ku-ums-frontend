"use client";

import { useState } from "react";
import { ArrowLeft, Check, Pencil, Sparkles, Trash2, Undo2 } from "lucide-react";

import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import { Button } from "@/components/ui/button";
import { useClassrooms } from "@/hooks/classroom.hook";
import {
    useCreateBulkClassSchedules,
    useLatestClassSchedule,
} from "@/hooks/cs.hooks";
import { formatStatus } from "@/lib/formatStatus";
import {
    CLASS_DAYS,
    findOverlapping,
    floorName,
    getScheduleError,
    type IScheduleCourse,
} from "@/lib/schedule.conflicts";
import { timeToMinutes } from "@/lib/schedule.utils";
import type { IClassroom } from "@/types/classroom.types";
import type { IScheduleDraft, IScheduleDraftCourse } from "@/types/cs.types";
import type { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types";

import { ScheduleDialogShell, ScheduleError } from "./schedule-dialog-shell";
import {
    getSlotProblem,
    ScheduleSlotFields,
    type IScheduleSlotValue,
} from "./schedule-slot-fields";

interface IDraftRow extends IScheduleSlotValue {
    id: string;
    courseId: string;
    isRemoved: boolean;
    /** Why no place was found */
    problem: string | null;
    /** About the room of the draft, so it goes away with another room */
    warning: string | null;
    draftRoomId: string | null;
}

const toCourse = (course: IScheduleDraftCourse): IScheduleCourse => ({
    id: course.id,
    instructorIds: course.instructorIds,
    instructorNames: Object.fromEntries(
        course.instructors.map(({ id, name }) => [id, name]),
    ),
});

const yearOf = (
    course: Pick<IScheduleDraftCourse, "academicYear" | "academicTerm">,
) =>
    `${course.academicYear}, ${course.academicTerm}`;

interface AutoScheduleReviewProps {
    draft: IScheduleDraft;
    /** Name of the building */
    place: string;
    /** The primary floor first */
    floors: number[];
    buildingId: string;
    onBack: () => void;
    onClose: () => void;
    onSaved: (count: number) => void;
}

export function AutoScheduleReview({
    draft,
    place,
    floors,
    buildingId,
    onBack,
    onClose,
    onSaved,
}: AutoScheduleReviewProps) {
    const [rows, setRows] = useState<IDraftRow[]>(() =>
        draft.classes.map((item, index) => ({
            id: `draft-${index}`,
            courseId: item.offeredCourseId,
            days: item.day ? [item.day] : [],
            startTime: item.startTime ?? "",
            endTime: item.endTime ?? "",
            buildingId,
            classroomId: item.classroomId ?? "",
            isRemoved: false,
            problem: item.problem,
            warning: item.warning,
            draftRoomId: item.classroomId,
        })),
    );
    const [editingId, setEditingId] = useState<string | null>(null);
    const [asking, setAsking] = useState<"save" | "back" | "close" | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { mutateAsync: createClasses, isPending: isSaving } =
        useCreateBulkClassSchedules();
    const { data: scheduleResponse } = useLatestClassSchedule();
    const { data: classroomsResponse } = useClassrooms();

    const saved: ClassScheduleItem[] = scheduleResponse?.data ?? [];
    const rooms: IClassroom[] = classroomsResponse?.data ?? [];
    const roomById = new Map(rooms.map((room) => [room.id, room]));
    const courseById = new Map(draft.courses.map((item) => [item.id, item]));
    const years = [...new Set(draft.courses.map(yearOf))];

    /** The other rows look like saved classes, so every clash check sees them */
    const draftItems: ClassScheduleItem[] = rows.flatMap((row) => {
        const course = courseById.get(row.courseId);
        const room = roomById.get(row.classroomId);
        if (row.isRemoved || !course || !room || !row.days.length || !row.endTime) {
            return [];
        }
        return {
            id: row.id,
            day: row.days[0],
            startTime: row.startTime,
            endTime: row.endTime,
            classroom: {
                id: room.id,
                roomNo: room.roomNo,
                floorNo: room.floorNo,
                academicBuilding: {
                    name: room.academicBuilding.name,
                    location: "",
                },
            },
            offeredCourse: {
                id: course.id,
                disciplineId: draft.disciplineId,
                academicTerm: course.academicTerm,
                academicYear: course.academicYear,
                status: "",
                course: {
                    id: "",
                    courseCode: course.courseCode,
                    title: course.title,
                    credit: course.credit,
                },
                instructorIds: course.instructorIds,
            },
        };
    });

    const viewOf = (row: IDraftRow) => {
        const course = courseById.get(row.courseId)!;
        const others = [
            ...saved,
            ...draftItems.filter((item) => item.id !== row.id),
        ];

        const blockedDays: Partial<Record<DayOfWeek, string>> = {};
        for (const item of others) {
            if (item.offeredCourse.id === course.id && item.isActive !== false) {
                blockedDays[item.day] =
                    `this course already has a class from ${item.startTime} to ${item.endTime}`;
            }
        }

        const isEmpty = !row.days.length && !row.startTime;
        const problem = row.days.some((day) => blockedDays[day])
            ? "This course already has a class on this day"
            : getSlotProblem(row, toCourse(course), others);

        const studentClash = findOverlapping(others, row).find(
            ({ offeredCourse }) =>
                offeredCourse.id !== course.id &&
                offeredCourse.disciplineId === draft.disciplineId &&
                yearOf(offeredCourse) === yearOf(course),
        );
        const warnings = [
            studentClash &&
                `Students of ${yearOf(course)} also have ${studentClash.offeredCourse.course.courseCode} at this time`,
            row.classroomId === row.draftRoomId && row.warning,
            !course.instructorIds.length && "No teacher is assigned yet",
        ].filter((text): text is string => Boolean(text));

        return { row, course, others, blockedDays, isEmpty, problem, warnings };
    };

    const roomText = (roomId: string) => {
        const room = roomById.get(roomId);
        return room
            ? `Room ${room.roomNo}, ${floorName(room.floorNo)}`
            : "No room chosen";
    };

    const views = rows.filter((row) => !row.isRemoved).map(viewOf);
    const ready = views.filter((view) => !view.problem);
    const unplaced = views.filter((view) => view.isEmpty);
    const broken = views.filter((view) => view.problem && !view.isEmpty);
    const removed = rows.filter((row) => row.isRemoved);

    const updateRow = (id: string, patch: Partial<IDraftRow>) => {
        setError(null);
        setRows((prev) =>
            prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
        );
    };

    const handleSave = async () => {
        setError(null);
        try {
            await createClasses({
                classes: ready.map(({ row }) => ({
                    offeredCourseId: row.courseId,
                    day: row.days[0],
                    classroomId: row.classroomId,
                    startTime: row.startTime,
                    endTime: row.endTime,
                })),
            });
            onSaved(ready.length);
        } catch (failure) {
            setAsking(null);
            setError(getScheduleError(failure));
        }
    };

    const count = (total: number) =>
        `${total} ${total === 1 ? "class" : "classes"}`;
    const summary = broken.length
        ? `${count(broken.length)} must be fixed first`
        : [
              `${count(ready.length)} ready`,
              unplaced.length && `${unplaced.length} without a place`,
              removed.length && `${removed.length} removed`,
          ]
              .filter(Boolean)
              .join(", ");

    return (
        <>
            <ScheduleDialogShell
                icon={<Sparkles className="h-5 w-5" />}
                title="Check the schedule"
                description={`${place}. Nothing is saved until you confirm.`}
                isSaving={isSaving}
                onClose={() => setAsking("close")}
                footer={
                    <>
                        {error && <ScheduleError>{error}</ScheduleError>}
                        {broken.length > 0 && (
                            <div className="flex max-h-24 flex-wrap items-center gap-2 overflow-y-auto text-sm">
                                <span className="text-destructive">Fix:</span>
                                {broken.map(({ row, course }) => (
                                    <Button
                                        key={row.id}
                                        type="button"
                                        variant="secondary"
                                        size="xs"
                                        isDisabled={isSaving}
                                        onClick={() => {
                                            setEditingId(row.id);
                                            document
                                                .getElementById(row.id)
                                                ?.scrollIntoView();
                                        }}
                                    >
                                        {course.courseCode}
                                    </Button>
                                ))}
                            </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p
                                className="text-sm text-muted-foreground"
                                aria-live="polite"
                            >
                                {summary}
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    isDisabled={isSaving}
                                    onClick={() => setAsking("back")}
                                >
                                    <ArrowLeft />
                                    Back
                                </Button>
                                <Button
                                    type="button"
                                    isDisabled={
                                        isSaving ||
                                        !ready.length ||
                                        broken.length > 0
                                    }
                                    onClick={() => setAsking("save")}
                                >
                                    <Check />
                                    Create {count(ready.length)}
                                </Button>
                            </div>
                        </div>
                    </>
                }
            >
                <p className="text-sm text-foreground">
                    {floors.map((floorNo, index) => (
                        <span key={floorNo} className="mr-4 inline-block">
                            {floorName(floorNo)} (
                            {index === 0 ? "primary" : "secondary"}):{" "}
                            <strong>
                                {count(
                                    draftItems.filter(
                                        (item) =>
                                            item.classroom.floorNo === floorNo,
                                    ).length,
                                )}
                            </strong>
                        </span>
                    ))}
                </p>

                {draft.alreadyScheduled > 0 && (
                    <p className="text-sm text-muted-foreground">
                        {draft.alreadyScheduled}{" "}
                        {draft.alreadyScheduled === 1
                            ? "course already has classes and is"
                            : "courses already have classes and are"}{" "}
                        not in this list.
                    </p>
                )}

                {years.map((year) => {
                    const yearViews = views
                        .filter((view) => yearOf(view.course) === year)
                        // A row that is being edited must not jump to another place
                        .sort((a, b) =>
                            editingId
                                ? 0
                                : Number(a.isEmpty) - Number(b.isEmpty) ||
                                  CLASS_DAYS.indexOf(a.row.days[0]) -
                                      CLASS_DAYS.indexOf(b.row.days[0]) ||
                                  timeToMinutes(a.row.startTime) -
                                      timeToMinutes(b.row.startTime),
                        );
                    if (!yearViews.length) return null;

                    return (
                        <section key={year} className="space-y-2">
                            <h3 className="text-sm font-semibold text-foreground">
                                {year}
                            </h3>
                            <ul className="divide-y rounded-lg border">
                                {yearViews.map((view) => {
                                    const { row, course } = view;
                                    const isEditing = editingId === row.id;
                                    return (
                                        <li key={row.id} id={row.id} className="p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="grid min-w-0 flex-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                                                    <div>
                                                        <p className="font-semibold text-primary">
                                                            {course.courseCode}
                                                            {course.isLab && " (lab)"}
                                                        </p>
                                                        <p className="text-foreground">
                                                            {course.title}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {course.instructors
                                                                .map(({ name }) => name)
                                                                .join(", ")}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        {view.isEmpty ? (
                                                            <p className="text-destructive">
                                                                No place found
                                                            </p>
                                                        ) : (
                                                            <>
                                                                <p className="font-medium text-foreground">
                                                                    {row.days[0]
                                                                        ? formatStatus(row.days[0])
                                                                        : "No day"}
                                                                    , {row.startTime || "?"} to{" "}
                                                                    {row.endTime || "?"}
                                                                </p>
                                                                <p className="text-muted-foreground">
                                                                    {roomText(row.classroomId)}
                                                                </p>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex shrink-0 gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        aria-label={`${isEditing ? "Finish editing" : "Edit"} ${course.courseCode}`}
                                                        isDisabled={isSaving}
                                                        onClick={() =>
                                                            setEditingId(
                                                                isEditing ? null : row.id,
                                                            )
                                                        }
                                                    >
                                                        {isEditing ? (
                                                            <Check className="text-primary" />
                                                        ) : (
                                                            <Pencil className="text-primary" />
                                                        )}
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        aria-label={`Remove ${course.courseCode}`}
                                                        isDisabled={isSaving}
                                                        onClick={() => {
                                                            if (isEditing) setEditingId(null);
                                                            updateRow(row.id, {
                                                                isRemoved: true,
                                                            });
                                                        }}
                                                    >
                                                        <Trash2 className="text-red-500" />
                                                    </Button>
                                                </div>
                                            </div>

                                            {view.isEmpty
                                                ? row.problem && (
                                                      <p className="mt-2 text-sm text-destructive">
                                                          {row.problem}. Edit it to choose
                                                          a time yourself.
                                                      </p>
                                                  )
                                                : view.problem &&
                                                  !isEditing && (
                                                      <p className="mt-2 text-sm text-destructive">
                                                          {view.problem}
                                                      </p>
                                                  )}
                                            {view.warnings.map((text) => (
                                                <p
                                                    key={text}
                                                    className="mt-2 text-sm text-amber-700 dark:text-amber-300"
                                                >
                                                    {text}
                                                </p>
                                            ))}

                                            {isEditing && (
                                                <div className="mt-4 space-y-4 border-t pt-4">
                                                    <ScheduleSlotFields
                                                        value={row}
                                                        onChange={(patch) =>
                                                            updateRow(row.id, patch)
                                                        }
                                                        course={toCourse(course)}
                                                        schedules={view.others}
                                                        blockedDays={view.blockedDays}
                                                        singleDay
                                                        disabled={isSaving}
                                                    />
                                                    <div className="flex items-center justify-end gap-3">
                                                        <p className="text-sm text-muted-foreground">
                                                            {view.problem}
                                                        </p>
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() => setEditingId(null)}
                                                        >
                                                            Done
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    );
                })}

                {removed.length > 0 && (
                    <section className="space-y-2">
                        <h3 className="text-sm font-semibold text-foreground">
                            Removed, will not be created
                        </h3>
                        <ul className="divide-y rounded-lg border border-dashed">
                            {removed.map((row) => (
                                <li
                                    key={row.id}
                                    className="flex items-center justify-between gap-3 px-4 py-2 text-sm text-muted-foreground"
                                >
                                    <span>
                                        {courseById.get(row.courseId)?.courseCode}
                                        {row.days[0] &&
                                            `: ${formatStatus(row.days[0])}, ${row.startTime} to ${row.endTime}`}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="xs"
                                        isDisabled={isSaving}
                                        onClick={() =>
                                            updateRow(row.id, { isRemoved: false })
                                        }
                                    >
                                        <Undo2 />
                                        Put back
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </ScheduleDialogShell>

            <ConfirmSubmitDialog
                open={asking === "save"}
                onOpenChange={(open) => !open && setAsking(null)}
                onConfirm={handleSave}
                isLoading={isSaving}
                title={`Create ${count(ready.length)}?`}
                description="Teachers and students will see these classes in their schedule."
                confirmText="Yes, create"
            >
                <ul className="space-y-1 rounded-lg border bg-muted/50 px-4 py-3 text-sm">
                    {years.map((year) => {
                        const total = ready.filter(
                            (view) => yearOf(view.course) === year,
                        ).length;
                        return (
                            total > 0 && (
                                <li key={year}>
                                    {year}: {count(total)}
                                </li>
                            )
                        );
                    })}
                    {unplaced.length + removed.length > 0 && (
                        <li className="text-destructive">
                            Not created: {count(unplaced.length + removed.length)}{" "}
                            without a place or removed
                        </li>
                    )}
                    {ready.some((view) => view.warnings.length > 0) && (
                        <li className="text-amber-700 dark:text-amber-300">
                            {count(
                                ready.filter((view) => view.warnings.length > 0)
                                    .length,
                            )}{" "}
                            with a warning in the list
                        </li>
                    )}
                </ul>
            </ConfirmSubmitDialog>

            <ConfirmSubmitDialog
                open={asking === "back" || asking === "close"}
                onOpenChange={(open) => !open && setAsking(null)}
                onConfirm={asking === "back" ? onBack : onClose}
                title="Discard this schedule?"
                description="It is not saved yet, so your changes will be lost."
                confirmText="Discard"
            />
        </>
    );
}
