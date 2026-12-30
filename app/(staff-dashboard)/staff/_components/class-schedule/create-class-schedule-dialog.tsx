"use client";

import { useState } from "react";
import { CalendarPlus, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useClassrooms } from "@/hooks/classroom.hook";
import {
    useCreateMultipleClassSchedules,
    useLatestClassSchedule,
} from "@/hooks/cs.hooks";
import { formatStatus } from "@/lib/formatStatus";
import {
    CLASS_DAYS,
    getScheduleError,
    type IScheduleCourse,
} from "@/lib/schedule.conflicts";
import type { IClassroom } from "@/types/classroom.types";
import type { OfferedCourseDetails } from "@/types/course.types";
import type { ClassScheduleItem, DayOfWeek } from "@/types/schedule.types";

import { ScheduleDialogShell, ScheduleError } from "./schedule-dialog-shell";
import {
    getSlotProblem,
    ScheduleSlotFields,
    scheduleSelectClass,
    type IScheduleSlotValue,
} from "./schedule-slot-fields";

interface IScheduleGroup extends IScheduleSlotValue {
    id: number;
}

let groupCounter = 0;
const newGroup = (): IScheduleGroup => ({
    id: ++groupCounter,
    days: [],
    startTime: "",
    endTime: "",
    buildingId: "",
    classroomId: "",
});

const toScheduleCourse = (course: OfferedCourseDetails): IScheduleCourse => ({
    id: course.id,
    instructorIds: course.instructorIds,
    instructorNames: Object.fromEntries(
        (course.instructors ?? []).map(({ teacher }) => [
            teacher.id,
            teacher.user.name,
        ]),
    ),
});

interface CreateClassScheduleDialogProps {
    offeredCourses: OfferedCourseDetails[];
    isLoading: boolean;
}

export function CreateClassScheduleDialog({
    offeredCourses,
    isLoading,
}: CreateClassScheduleDialogProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button onClick={() => setOpen(true)}>
                <Plus />
                Create class schedule
            </Button>

            {open && (
                <CreateScheduleForm
                    offeredCourses={offeredCourses}
                    isLoading={isLoading}
                    onClose={() => setOpen(false)}
                />
            )}
        </>
    );
}

function CreateScheduleForm({
    offeredCourses,
    isLoading,
    onClose,
}: CreateClassScheduleDialogProps & { onClose: () => void }) {
    const [courseId, setCourseId] = useState("");
    const [groups, setGroups] = useState<IScheduleGroup[]>([newGroup()]);
    const [error, setError] = useState<string | null>(null);

    const { mutateAsync: createSchedules, isPending: isSaving } =
        useCreateMultipleClassSchedules();
    const { data: scheduleResponse } = useLatestClassSchedule();
    const { data: classroomsResponse } = useClassrooms();

    const schedules: ClassScheduleItem[] = scheduleResponse?.data ?? [];
    const rooms: IClassroom[] = classroomsResponse?.data ?? [];

    const selected = offeredCourses.find((item) => item.id === courseId);
    const course = selected && toScheduleCourse(selected);
    const teacherNames = Object.values(course?.instructorNames ?? {});

    const classesOf = (id: string) =>
        schedules.filter(
            (item) => item.offeredCourse.id === id && item.isActive !== false,
        );

    /** A course can have one class per day */
    const blockedDaysFor = (groupId: number) => {
        const blocked: Partial<Record<DayOfWeek, string>> = {};
        for (const [index, group] of groups.entries()) {
            if (group.id === groupId) continue;
            for (const day of group.days) {
                blocked[day] = `already used in Time ${index + 1}`;
            }
        }
        for (const item of classesOf(courseId)) {
            blocked[item.day] =
                `this course already has a class from ${item.startTime} to ${item.endTime}`;
        }
        return blocked;
    };

    const updateGroup = (id: number, patch: Partial<IScheduleSlotValue>) => {
        setError(null);
        setGroups((prev) =>
            prev.map((group) =>
                group.id === id ? { ...group, ...patch } : group,
            ),
        );
    };

    const changeCourse = (id: string) => {
        setError(null);
        setCourseId(id);
        // Keep the time and room, but not a day on which the new course has a class
        const taken = classesOf(id).map((item) => item.day);
        setGroups((prev) =>
            prev.map((group) => ({
                ...group,
                days: group.days.filter((day) => !taken.includes(day)),
            })),
        );
    };

    const problems = course
        ? groups.map((group) => getSlotProblem(group, course, schedules))
        : [];
    const firstProblem = problems.findIndex(Boolean);
    const nextStep = !course
        ? "Choose a course to start"
        : firstProblem < 0
            ? null
            : groups.length > 1
                ? `Time ${firstProblem + 1}: ${problems[firstProblem]}`
                : problems[firstProblem];

    const total = groups.reduce((sum, group) => sum + group.days.length, 0);
    const usedDays = new Set([
        ...groups.flatMap((group) => group.days),
        ...classesOf(courseId).map((item) => item.day),
    ]);

    const handleSubmit = async () => {
        setError(null);
        try {
            await createSchedules({
                offeredCourseId: courseId,
                schedules: groups.flatMap((group) =>
                    group.days.map((day) => ({
                        day,
                        classroomId: group.classroomId,
                        startTime: group.startTime,
                        endTime: group.endTime,
                    })),
                ),
            });
            toast.success(
                total === 1 ? "Class created" : `${total} classes created`,
            );
            onClose();
        } catch (failure) {
            setError(getScheduleError(failure));
        }
    };

    return (
        <ScheduleDialogShell
            icon={<CalendarPlus className="h-5 w-5" />}
            title="Create class schedule"
            description="Choose a course, then its days, time and room. Classes repeat every week."
            isSaving={isSaving}
            onClose={onClose}
            footer={
                <>
                    {error && <ScheduleError>{error}</ScheduleError>}

                    {!nextStep && (
                        <ul className="space-y-1 text-sm text-foreground">
                            {groups.map((group) => (
                                <li key={group.id}>
                                    <span className="font-semibold">
                                        {selected?.course.courseCode}
                                    </span>
                                    : {group.days.map(formatStatus).join(", ")},{" "}
                                    {group.startTime} to {group.endTime}, Room{" "}
                                    {
                                        rooms.find(
                                            (room) => room.id === group.classroomId,
                                        )?.roomNo
                                    }
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground" aria-live="polite">
                            {nextStep ?? "Ready to create"}
                        </p>
                        <div className="flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                isDisabled={isSaving}
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                isDisabled={isSaving || !!nextStep}
                                onClick={() => void handleSubmit()}
                            >
                                {isSaving ? (
                                    <Loader2 className="animate-spin" />
                                ) : (
                                    <Plus />
                                )}
                                {isSaving
                                    ? "Creating..."
                                    : total > 1
                                        ? `Create ${total} classes`
                                        : "Create class"}
                            </Button>
                        </div>
                    </div>
                </>
            }
        >
            <div className="space-y-2">
                <Label htmlFor="schedule-course">Course</Label>
                <select
                    id="schedule-course"
                    value={courseId}
                    disabled={isSaving}
                    onChange={(e) => changeCourse(e.target.value)}
                    className={scheduleSelectClass}
                >
                    <option value="">
                        {isLoading
                            ? "Loading courses..."
                            : offeredCourses.length
                                ? "Select a course"
                                : "No courses are offered in the current term"}
                    </option>
                    {offeredCourses.map((item) => {
                        const count = classesOf(item.id).length;
                        return (
                            <option key={item.id} value={item.id}>
                                {item.course.courseCode} - {item.course.title} (
                                {count
                                    ? `${count} ${count === 1 ? "class" : "classes"} a week`
                                    : "no classes yet"}
                                )
                            </option>
                        );
                    })}
                </select>
                {selected && (
                    <p className="text-xs text-muted-foreground">
                        {selected.academicYear}, {selected.academicTerm}.{" "}
                        {teacherNames.length > 0 &&
                            `Teacher: ${teacherNames.join(", ")}`}
                        {!selected.instructorIds.length &&
                            "No teacher is assigned yet, so teacher clashes cannot be checked"}
                    </p>
                )}
            </div>

            {course &&
                groups.map((group, index) => (
                    <section
                        key={group.id}
                        className={
                            groups.length > 1
                                ? "space-y-4 rounded-xl border p-4"
                                : undefined
                        }
                    >
                        {groups.length > 1 && (
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-foreground">
                                    Time {index + 1}
                                </h3>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Remove time ${index + 1}`}
                                    isDisabled={isSaving}
                                    onClick={() =>
                                        setGroups((prev) =>
                                            prev.filter(
                                                (item) => item.id !== group.id,
                                            ),
                                        )
                                    }
                                >
                                    <Trash2 className="text-red-500" />
                                </Button>
                            </div>
                        )}

                        <ScheduleSlotFields
                            value={group}
                            onChange={(patch) => updateGroup(group.id, patch)}
                            course={course}
                            schedules={schedules}
                            blockedDays={blockedDaysFor(group.id)}
                            disabled={isSaving}
                        />
                    </section>
                ))}

            {course && usedDays.size < CLASS_DAYS.length && total > 0 && (
                <Button
                    type="button"
                    variant="outline"
                    className="w-full border-dashed"
                    isDisabled={isSaving}
                    onClick={() => setGroups((prev) => [...prev, newGroup()])}
                >
                    <Plus />
                    Add a different time or room for other days
                </Button>
            )}
        </ScheduleDialogShell>
    );
}
