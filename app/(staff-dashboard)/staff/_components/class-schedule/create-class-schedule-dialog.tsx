// "use client";

// import { useState } from "react";
// import { useForm } from "@tanstack/react-form";
// import { CalendarPlus, Loader2, Plus, X } from "lucide-react";
// import { toast } from "sonner";
// import { useRouter } from "next/navigation";

// import { Button } from "@/components/ui/button";
// import { Label } from "@/components/ui/label";

// import type { OfferedCourseDetails } from "@/types/course.types";
// import {
//     CreateClassScheduleFormValues,
//     createClassScheduleSchema,
// } from "../../dashboard/class-schedule/cs.validation";
// import { useCreateClassSchedule } from "@/hooks/cs.hooks";

// import { TIME_SLOTS } from "@/lib/utils";
// import { useAcademicBuildings, useClassrooms } from "@/hooks/classroom.hook";

// const dayOptions = [
//     "SUNDAY",
//     "MONDAY",
//     "TUESDAY",
//     "WEDNESDAY",
//     "THURSDAY",
//     "FRIDAY",
//     "SATURDAY",
// ] as const;

// interface CreateClassScheduleDialogProps {
//     offeredCourses: OfferedCourseDetails[];
// }

// const initialValues: CreateClassScheduleFormValues = {
//     offeredCourseId: "",
//     classroomId: "",
//     day: "SUNDAY",
//     startTime: "",
//     endTime: "",
//     isActive: true,
// };

// const selectClass =
//     "h-11 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-[#00aeef] focus:ring-2 focus:ring-[#00aeef]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

// function FieldError({ errors }: { errors: unknown[] }) {
//     if (errors.length === 0) return null;

//     return (
//         <p className="text-xs text-red-500">
//             {errors
//                 .map((error) =>
//                     typeof error === "string"
//                         ? error
//                         : (error as { message?: string })?.message,
//                 )
//                 .join(", ")}
//         </p>
//     );
// }

// export function CreateClassScheduleDialog({
//     offeredCourses,
// }: CreateClassScheduleDialogProps) {
//     const [open, setOpen] = useState(false);
//     const router = useRouter();

//     // UI-only filter. The building id is NOT sent to the backend.
//     const [buildingId, setBuildingId] = useState("");

//     const { mutateAsync: createSchedule, isPending: creating } =
//         useCreateClassSchedule();

//     const { data: buildingsResponse, isPending: buildingsLoading } =
//         useAcademicBuildings();
//     const { data: classroomsResponse, isPending: classroomsLoading } =
//         useClassrooms();

//     const buildings = buildingsResponse?.data ?? [];
//     const allClassrooms = classroomsResponse?.data ?? [];

//     // Only rooms that belong to the selected building
//     const buildingClassrooms = buildingId
//         ? allClassrooms.filter(
//             (room: any) => room.academicBuilding.id === buildingId,
//         )
//         : [];

//     const form = useForm({
//         defaultValues: initialValues,

//         validators: {
//             onSubmit: createClassScheduleSchema,
//         },

//         onSubmit: async ({ value }) => {
//             try {
//                 // value.classroomId is the selected classroom
//                 await createSchedule(value);
//                 toast.success("Class schedule created successfully");
//                 form.reset();
//                 setBuildingId("");
//                 setOpen(false);
//                 router.refresh();

//             } catch (error) {
//                 console.error("Create class schedule error:", error);
//                 toast.error("Failed to create class schedule");
//             }
//         },
//     });

//     const closeDialog = () => {
//         setOpen(false);
//         setBuildingId("");
//         form.reset();
//     };

//     return (
//         <>
//             <Button
//                 onClick={() => setOpen(true)}
//                 className="gap-2 bg-[#00aeef] text-white hover:bg-[#0096ce]"
//             >
//                 <Plus className="h-4 w-4" />
//                 Create Class Schedule
//             </Button>

//             {open && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
//                     <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
//                         <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-5">
//                             <div className="flex items-center gap-3">
//                                 <div className="rounded-lg bg-[#00aeef]/10 p-2.5">
//                                     <CalendarPlus className="h-5 w-5 text-[#00aeef]" />
//                                 </div>

//                                 <div>
//                                     <h2 className="font-semibold text-slate-900">
//                                         Create Class Schedule
//                                     </h2>
//                                     <p className="text-xs text-muted-foreground">
//                                         Add a weekly course schedule
//                                     </p>
//                                 </div>
//                             </div>

//                             <Button
//                                 type="button"
//                                 variant="ghost"
//                                 size="icon"
//                                 onClick={closeDialog}
//                                 isDisabled={creating}
//                             >
//                                 <X className="h-5 w-5" />
//                             </Button>
//                         </div>

//                         <form
//                             onSubmit={(e) => {
//                                 e.preventDefault();
//                                 e.stopPropagation();
//                                 form.handleSubmit();
//                             }}
//                             className="space-y-5 p-6"
//                         >
//                             {/* Offered Course */}
//                             <form.Field
//                                 name="offeredCourseId"
//                                 children={(field) => (
//                                     <div className="space-y-2">
//                                         <Label htmlFor={field.name}>
//                                             Offered Course{" "}
//                                             <span className="text-red-500">*</span>
//                                         </Label>

//                                         <select
//                                             id={field.name}
//                                             value={field.state.value}
//                                             onBlur={field.handleBlur}
//                                             onChange={(e) =>
//                                                 field.handleChange(e.target.value)
//                                             }
//                                             className={selectClass}
//                                         >
//                                             <option value="">
//                                                 Select an offered course
//                                             </option>

//                                             {offeredCourses.map((item) => (
//                                                 <option key={item.id} value={item.id}>
//                                                     {item.course.courseCode} -{" "}
//                                                     {item.course.title}
//                                                 </option>
//                                             ))}
//                                         </select>

//                                         <FieldError errors={field.state.meta.errors} />
//                                     </div>
//                                 )}
//                             />

//                             {/* Day */}
//                             <form.Field
//                                 name="day"
//                                 children={(field) => (
//                                     <div className="space-y-2">
//                                         <Label htmlFor={field.name}>
//                                             Class Day{" "}
//                                             <span className="text-red-500">*</span>
//                                         </Label>

//                                         <select
//                                             id={field.name}
//                                             value={field.state.value}
//                                             onChange={(e) =>
//                                                 field.handleChange(
//                                                     e.target
//                                                         .value as CreateClassScheduleFormValues["day"],
//                                                 )
//                                             }
//                                             className={selectClass}
//                                         >
//                                             {dayOptions.map((day) => (
//                                                 <option key={day} value={day}>
//                                                     {day}
//                                                 </option>
//                                             ))}
//                                         </select>
//                                     </div>
//                                 )}
//                             />

//                             <div className="grid gap-4 sm:grid-cols-2">
//                                 {/* Start Time */}
//                                 <form.Field
//                                     name="startTime"
//                                     children={(field) => (
//                                         <div className="space-y-2">
//                                             <Label htmlFor={field.name}>
//                                                 Start Time{" "}
//                                                 <span className="text-red-500">*</span>
//                                             </Label>

//                                             <select
//                                                 id={field.name}
//                                                 value={field.state.value}
//                                                 onBlur={field.handleBlur}
//                                                 onChange={(e) =>
//                                                     field.handleChange(e.target.value)
//                                                 }
//                                                 className={selectClass}
//                                             >
//                                                 <option value="">Select start time</option>

//                                                 {TIME_SLOTS.slice(0, -1).map((time) => (
//                                                     <option key={time} value={time}>
//                                                         {time}
//                                                     </option>
//                                                 ))}
//                                             </select>

//                                             <FieldError errors={field.state.meta.errors} />
//                                         </div>
//                                     )}
//                                 />

//                                 {/* End Time */}
//                                 <form.Field
//                                     name="endTime"
//                                     children={(field) => (
//                                         <div className="space-y-2">
//                                             <Label htmlFor={field.name}>
//                                                 End Time{" "}
//                                                 <span className="text-red-500">*</span>
//                                             </Label>

//                                             <select
//                                                 id={field.name}
//                                                 value={field.state.value}
//                                                 onBlur={field.handleBlur}
//                                                 onChange={(e) =>
//                                                     field.handleChange(e.target.value)
//                                                 }
//                                                 className={selectClass}
//                                             >
//                                                 <option value="">Select end time</option>

//                                                 {TIME_SLOTS.filter((time) => {
//                                                     const start = TIME_SLOTS.indexOf(
//                                                         form.getFieldValue("startTime"),
//                                                     );

//                                                     return TIME_SLOTS.indexOf(time) > start;
//                                                 }).map((time) => (
//                                                     <option key={time} value={time}>
//                                                         {time}
//                                                     </option>
//                                                 ))}
//                                             </select>

//                                             <FieldError errors={field.state.meta.errors} />
//                                         </div>
//                                     )}
//                                 />
//                             </div>

//                             {/* Building (UI filter only) */}
//                             <div className="space-y-2">
//                                 <Label htmlFor="building">
//                                     Building <span className="text-red-500">*</span>
//                                 </Label>

//                                 <select
//                                     id="building"
//                                     value={buildingId}
//                                     disabled={buildingsLoading}
//                                     onChange={(e) => {
//                                         setBuildingId(e.target.value);
//                                         // Previously selected room belongs to another building
//                                         form.setFieldValue("classroomId", "");
//                                     }}
//                                     className={selectClass}
//                                 >
//                                     <option value="">
//                                         {buildingsLoading
//                                             ? "Loading buildings..."
//                                             : "Select a building"}
//                                     </option>

//                                     {buildings.map((building: any) => (
//                                         <option key={building.id} value={building.id}>
//                                             {building.name}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             {/* Classroom (sent to backend) */}
//                             <form.Field
//                                 name="classroomId"
//                                 children={(field) => (
//                                     <div className="space-y-2">
//                                         <Label htmlFor={field.name}>
//                                             Classroom{" "}
//                                             <span className="text-red-500">*</span>
//                                         </Label>

//                                         <select
//                                             id={field.name}
//                                             value={field.state.value}
//                                             onBlur={field.handleBlur}
//                                             disabled={!buildingId || classroomsLoading}
//                                             onChange={(e) =>
//                                                 field.handleChange(e.target.value)
//                                             }
//                                             className={selectClass}
//                                         >
//                                             <option value="">
//                                                 {!buildingId
//                                                     ? "Select a building first"
//                                                     : classroomsLoading
//                                                         ? "Loading classrooms..."
//                                                         : buildingClassrooms.length === 0
//                                                             ? "No classrooms in this building"
//                                                             : "Select a classroom"}
//                                             </option>

//                                             {buildingClassrooms.map((room: any) => (
//                                                 <option key={room.id} value={room.id}>
//                                                     {room.roomNo}
//                                                     {room.floorNo === 0
//                                                         ? " · Ground Floor"
//                                                         : ` · Floor ${room.floorNo}`}
//                                                     {room.capacity
//                                                         ? ` · Capacity ${room.capacity}`
//                                                         : ""}
//                                                 </option>
//                                             ))}
//                                         </select>

//                                         <FieldError errors={field.state.meta.errors} />
//                                     </div>
//                                 )}
//                             />

//                             {/* Active */}
//                             <form.Field
//                                 name="isActive"
//                                 children={(field) => (
//                                     <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
//                                         <input
//                                             type="checkbox"
//                                             checked={field.state.value ?? true}
//                                             onChange={(e) =>
//                                                 field.handleChange(e.target.checked)
//                                             }
//                                             className="h-4 w-4 accent-[#00aeef]"
//                                         />

//                                         <div>
//                                             <p className="text-sm font-medium text-slate-800">
//                                                 Active Schedule
//                                             </p>
//                                             <p className="text-xs text-muted-foreground">
//                                                 Enable this schedule immediately
//                                             </p>
//                                         </div>
//                                     </label>
//                                 )}
//                             />

//                             <div className="flex justify-end gap-3 border-t pt-5">
//                                 <Button
//                                     type="button"
//                                     variant="outline"
//                                     isDisabled={creating}
//                                     onClick={closeDialog}
//                                 >
//                                     Cancel
//                                 </Button>

//                                 <form.Subscribe
//                                     selector={(state) => state.canSubmit}
//                                     children={(canSubmit) => (
//                                         <Button
//                                             type="submit"
//                                             isDisabled={!canSubmit || creating}
//                                             className="gap-2 bg-[#00aeef] hover:bg-[#0096ce]"
//                                         >
//                                             {creating ? (
//                                                 <>
//                                                     <Loader2 className="h-4 w-4 animate-spin" />
//                                                     Creating...
//                                                 </>
//                                             ) : (
//                                                 <>
//                                                     <Plus className="h-4 w-4" />
//                                                     Create Schedule
//                                                 </>
//                                             )}
//                                         </Button>
//                                     )}
//                                 />
//                             </div>
//                         </form>
//                     </div>
//                 </div>
//             )}
//         </>
//     );
// }
"use client";

import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { CalendarPlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import type { OfferedCourseDetails } from "@/types/course.types";

import {
    CreateClassScheduleFormValues,
    createClassScheduleSchema,
} from "../../dashboard/class-schedule/cs.validation";
import {
    useCreateClassSchedule,
    useCreateMultipleClassSchedules,
} from "@/hooks/cs.hooks";

import { TIME_SLOTS } from "@/lib/utils";
import { useAcademicBuildings, useClassrooms } from "@/hooks/classroom.hook";
import { DayOfWeek } from "@/types/schedule.types";
import { IClassScheduleItem } from "@/types/cs.types";

const dayOptions: DayOfWeek[] = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];

const initialValues: CreateClassScheduleFormValues = {
    offeredCourseId: "",
    classroomId: "",
    day: "SUNDAY",
    startTime: "",
    endTime: "",
    isActive: true,
};

const selectClass =
    "h-11 w-full rounded-md border bg-white px-3 text-sm outline-none focus:border-[#00aeef] focus:ring-2 focus:ring-[#00aeef]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

/* ---------- Types ---------- */

type Mode = "single" | "multiple";

interface IScheduleBlock {
    id: number;
    days: DayOfWeek[];
    buildingId: string;
    classroomId: string;
    startTime: string;
    endTime: string;
}

let blockCounter = 0;
const newBlock = (): IScheduleBlock => ({
    id: ++blockCounter,
    days: [],
    buildingId: "",
    classroomId: "",
    startTime: "",
    endTime: "",
});

/* ---------- Helpers ---------- */

function FieldError({ errors }: { errors: unknown[] }) {
    if (errors.length === 0) return null;

    return (
        <p className="text-xs text-red-500">
            {errors
                .map((error) =>
                    typeof error === "string"
                        ? error
                        : (error as { message?: string })?.message,
                )
                .join(", ")}
        </p>
    );
}

function roomLabel(room: any) {
    return `${room.roomNo}${room.floorNo === 0 ? " · Ground Floor" : ` · Floor ${room.floorNo}`
        }${room.capacity ? ` · Capacity ${room.capacity}` : ""}`;
}

/* ---------- Component ---------- */

interface CreateClassScheduleDialogProps {
    offeredCourses: OfferedCourseDetails[];
}

export function CreateClassScheduleDialog({
    offeredCourses,
}: CreateClassScheduleDialogProps) {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<Mode>("single");

    // Single mode: building is a UI-only filter
    const [buildingId, setBuildingId] = useState("");

    // Multiple mode state
    const [multiCourseId, setMultiCourseId] = useState("");
    const [multiActive, setMultiActive] = useState(true);
    const [blocks, setBlocks] = useState<IScheduleBlock[]>([newBlock()]);

    const { mutateAsync: createSchedule, isPending: creatingSingle } =
        useCreateClassSchedule();
    const { mutateAsync: createMultiple, isPending: creatingMultiple } =
        useCreateMultipleClassSchedules();
    const creating = creatingSingle || creatingMultiple;

    const { data: buildingsResponse, isPending: buildingsLoading } =
        useAcademicBuildings();
    const { data: classroomsResponse, isPending: classroomsLoading } =
        useClassrooms();

    const buildings = buildingsResponse?.data ?? [];
    const allClassrooms = classroomsResponse?.data ?? [];

    const roomsOf = (id: string) =>
        id
            ? allClassrooms.filter((room: any) => room.academicBuilding.id === id)
            : [];

    /* ----- Single form ----- */

    const form = useForm({
        defaultValues: initialValues,
        validators: { onSubmit: createClassScheduleSchema },
        onSubmit: async ({ value }) => {
            try {
                await createSchedule(value);
                toast.success("Class schedule created successfully");
                closeDialog();
                router.refresh();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to create class schedule",
                );
            }
        },
    });

    /* ----- Multiple helpers ----- */

    const updateBlock = (id: number, patch: Partial<IScheduleBlock>) =>
        setBlocks((prev) =>
            prev.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        );

    const toggleDay = (block: IScheduleBlock, day: DayOfWeek) =>
        updateBlock(block.id, {
            days: block.days.includes(day)
                ? block.days.filter((d) => d !== day)
                : [...block.days, day],
        });

    const removeBlock = (id: number) =>
        setBlocks((prev) => prev.filter((b) => b.id !== id));

    // Days already used by OTHER blocks (a course can have one class per day)
    const daysUsedElsewhere = (blockId: number) =>
        new Set(blocks.filter((b) => b.id !== blockId).flatMap((b) => b.days));

    const totalClasses = blocks.reduce((sum, b) => sum + b.days.length, 0);

    const handleMultipleSubmit = async () => {
        if (!multiCourseId) return toast.error("Select an offered course");

        for (const [i, b] of blocks.entries()) {
            const label = `Block ${i + 1}`;
            if (b.days.length === 0) return toast.error(`${label}: select at least one day`);
            if (!b.classroomId) return toast.error(`${label}: select a classroom`);
            if (!b.startTime || !b.endTime) return toast.error(`${label}: select start and end time`);
            if (TIME_SLOTS.indexOf(b.endTime) <= TIME_SLOTS.indexOf(b.startTime)) {
                return toast.error(`${label}: end time must be after start time`);
            }
        }

        // Expand blocks into one item per day
        const schedules: IClassScheduleItem[] = blocks.flatMap((b) =>
            b.days.map((day) => ({
                day,
                classroomId: b.classroomId,
                startTime: b.startTime,
                endTime: b.endTime,
            })),
        );

        try {
            await createMultiple({
                offeredCourseId: multiCourseId,
                schedules,
                isActive: multiActive,
            });
            toast.success(`${schedules.length} class schedules created`);
            closeDialog();
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to create class schedules",
            );
        }
    };

    /* ----- Close / reset ----- */

    const closeDialog = () => {
        setOpen(false);
        setMode("single");
        setBuildingId("");
        setMultiCourseId("");
        setMultiActive(true);
        setBlocks([newBlock()]);
        form.reset();
    };

    const handleClose = () => {
        if (!creating) closeDialog();
    };

    /* ---------- Render ---------- */

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                className="gap-2 bg-[#00aeef] text-white hover:bg-[#0096ce]"
            >
                <Plus className="h-4 w-4" />
                Create Class Schedule
            </Button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div
                        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${mode === "multiple" ? "max-w-3xl" : "max-w-xl"
                            }`}
                    >
                        {/* Header */}
                        <div className="sticky top-0 z-10 border-b bg-white px-6 py-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-[#00aeef]/10 p-2.5">
                                        <CalendarPlus className="h-5 w-5 text-[#00aeef]" />
                                    </div>
                                    <div>
                                        <h2 className="font-semibold text-slate-900">
                                            Create Class Schedule
                                        </h2>
                                        <p className="text-xs text-muted-foreground">
                                            {mode === "single"
                                                ? "Add one class on one day"
                                                : "Add a weekly timetable for one course"}
                                        </p>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleClose}
                                    isDisabled={creating}
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            {/* Mode toggle */}
                            <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                                {(["single", "multiple"] as const).map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        disabled={creating}
                                        onClick={() => setMode(m)}
                                        className={`rounded-md px-3 py-2 text-sm font-medium transition ${mode === m
                                            ? "bg-white text-[#00aeef] shadow-sm"
                                            : "text-slate-600 hover:text-slate-900"
                                            }`}
                                    >
                                        {m === "single" ? "Single Schedule" : "Multiple Schedules"}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* ================= SINGLE ================= */}
                        {mode === "single" && (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    form.handleSubmit();
                                }}
                                className="space-y-5 p-6"
                            >
                                <form.Field
                                    name="offeredCourseId"
                                    children={(field) => (
                                        <div className="space-y-2">
                                            <Label htmlFor={field.name}>
                                                Offered Course <span className="text-red-500">*</span>
                                            </Label>
                                            <select
                                                id={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                                className={selectClass}
                                            >
                                                <option value="">Select an offered course</option>
                                                {offeredCourses.map((item) => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.course.courseCode} - {item.course.title}
                                                    </option>
                                                ))}
                                            </select>
                                            <FieldError errors={field.state.meta.errors} />
                                        </div>
                                    )}
                                />

                                <form.Field
                                    name="day"
                                    children={(field) => (
                                        <div className="space-y-2">
                                            <Label htmlFor={field.name}>
                                                Class Day <span className="text-red-500">*</span>
                                            </Label>
                                            <select
                                                id={field.name}
                                                value={field.state.value}
                                                onChange={(e) =>
                                                    field.handleChange(
                                                        e.target.value as CreateClassScheduleFormValues["day"],
                                                    )
                                                }
                                                className={selectClass}
                                            >
                                                {dayOptions.map((day) => (
                                                    <option key={day} value={day}>
                                                        {day}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                />

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <form.Field
                                        name="startTime"
                                        children={(field) => (
                                            <div className="space-y-2">
                                                <Label htmlFor={field.name}>
                                                    Start Time <span className="text-red-500">*</span>
                                                </Label>
                                                <select
                                                    id={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(e) => field.handleChange(e.target.value)}
                                                    className={selectClass}
                                                >
                                                    <option value="">Select start time</option>
                                                    {TIME_SLOTS.slice(0, -1).map((time) => (
                                                        <option key={time} value={time}>
                                                            {time}
                                                        </option>
                                                    ))}
                                                </select>
                                                <FieldError errors={field.state.meta.errors} />
                                            </div>
                                        )}
                                    />

                                    <form.Field
                                        name="endTime"
                                        children={(field) => (
                                            <div className="space-y-2">
                                                <Label htmlFor={field.name}>
                                                    End Time <span className="text-red-500">*</span>
                                                </Label>
                                                <select
                                                    id={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(e) => field.handleChange(e.target.value)}
                                                    className={selectClass}
                                                >
                                                    <option value="">Select end time</option>
                                                    {TIME_SLOTS.filter(
                                                        (time) =>
                                                            TIME_SLOTS.indexOf(time) >
                                                            TIME_SLOTS.indexOf(form.getFieldValue("startTime")),
                                                    ).map((time) => (
                                                        <option key={time} value={time}>
                                                            {time}
                                                        </option>
                                                    ))}
                                                </select>
                                                <FieldError errors={field.state.meta.errors} />
                                            </div>
                                        )}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="building">
                                        Building <span className="text-red-500">*</span>
                                    </Label>
                                    <select
                                        id="building"
                                        value={buildingId}
                                        disabled={buildingsLoading}
                                        onChange={(e) => {
                                            setBuildingId(e.target.value);
                                            form.setFieldValue("classroomId", "");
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

                                <form.Field
                                    name="classroomId"
                                    children={(field) => {
                                        const rooms = roomsOf(buildingId);
                                        return (
                                            <div className="space-y-2">
                                                <Label htmlFor={field.name}>
                                                    Classroom <span className="text-red-500">*</span>
                                                </Label>
                                                <select
                                                    id={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    disabled={!buildingId || classroomsLoading}
                                                    onChange={(e) => field.handleChange(e.target.value)}
                                                    className={selectClass}
                                                >
                                                    <option value="">
                                                        {!buildingId
                                                            ? "Select a building first"
                                                            : classroomsLoading
                                                                ? "Loading classrooms..."
                                                                : rooms.length === 0
                                                                    ? "No classrooms in this building"
                                                                    : "Select a classroom"}
                                                    </option>
                                                    {rooms.map((room: any) => (
                                                        <option key={room.id} value={room.id}>
                                                            {roomLabel(room)}
                                                        </option>
                                                    ))}
                                                </select>
                                                <FieldError errors={field.state.meta.errors} />
                                            </div>
                                        );
                                    }}
                                />

                                <form.Field
                                    name="isActive"
                                    children={(field) => (
                                        <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
                                            <input
                                                type="checkbox"
                                                checked={field.state.value ?? true}
                                                onChange={(e) => field.handleChange(e.target.checked)}
                                                className="h-4 w-4 accent-[#00aeef]"
                                            />
                                            <div>
                                                <p className="text-sm font-medium text-slate-800">
                                                    Active Schedule
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Enable this schedule immediately
                                                </p>
                                            </div>
                                        </label>
                                    )}
                                />

                                <div className="flex justify-end gap-3 border-t pt-5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        isDisabled={creating}
                                        onClick={handleClose}
                                    >
                                        Cancel
                                    </Button>

                                    <form.Subscribe
                                        selector={(state) => state.canSubmit}
                                        children={(canSubmit) => (
                                            <Button
                                                type="submit"
                                                isDisabled={!canSubmit || creating}
                                                className="gap-2 bg-[#00aeef] hover:bg-[#0096ce]"
                                            >
                                                {creatingSingle ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                        Creating...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus className="h-4 w-4" />
                                                        Create Schedule
                                                    </>
                                                )}
                                            </Button>
                                        )}
                                    />
                                </div>
                            </form>
                        )}

                        {/* ================= MULTIPLE ================= */}
                        {mode === "multiple" && (
                            <div className="space-y-5 p-6">
                                <div className="space-y-2">
                                    <Label htmlFor="multi-course">
                                        Offered Course <span className="text-red-500">*</span>
                                    </Label>
                                    <select
                                        id="multi-course"
                                        value={multiCourseId}
                                        onChange={(e) => setMultiCourseId(e.target.value)}
                                        className={selectClass}
                                    >
                                        <option value="">Select an offered course</option>
                                        {offeredCourses.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.course.courseCode} - {item.course.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <p className="text-xs text-muted-foreground">
                                    Each block is a timetable with its own days, room and time. Use
                                    one block with several days for the same timetable, and add
                                    another block for days that differ.
                                </p>

                                {blocks.map((block, index) => {
                                    const usedElsewhere = daysUsedElsewhere(block.id);
                                    const rooms = roomsOf(block.buildingId);

                                    return (
                                        <div
                                            key={block.id}
                                            className="space-y-4 rounded-xl border bg-slate-50/50 p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-semibold text-slate-800">
                                                    Block {index + 1}
                                                </h3>
                                                {blocks.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label="Remove block"
                                                        isDisabled={creating}
                                                        onClick={() => removeBlock(block.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                )}
                                            </div>

                                            {/* Days */}
                                            <div className="space-y-2">
                                                <Label>
                                                    Days <span className="text-red-500">*</span>
                                                </Label>
                                                <div className="flex flex-wrap gap-2">
                                                    {dayOptions.map((day) => {
                                                        const selected = block.days.includes(day);
                                                        const taken = usedElsewhere.has(day);
                                                        return (
                                                            <button
                                                                key={day}
                                                                type="button"
                                                                disabled={taken || creating}
                                                                onClick={() => toggleDay(block, day)}
                                                                title={taken ? "Used in another block" : undefined}
                                                                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${selected
                                                                    ? "border-[#00aeef] bg-[#00aeef] text-white"
                                                                    : "bg-white text-slate-700 hover:border-[#00aeef]"
                                                                    }`}
                                                            >
                                                                {day.slice(0, 3)}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Times */}
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label>
                                                        Start Time <span className="text-red-500">*</span>
                                                    </Label>
                                                    <select
                                                        value={block.startTime}
                                                        onChange={(e) =>
                                                            updateBlock(block.id, {
                                                                startTime: e.target.value,
                                                                endTime: "",
                                                            })
                                                        }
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
                                                    <Label>
                                                        End Time <span className="text-red-500">*</span>
                                                    </Label>
                                                    <select
                                                        value={block.endTime}
                                                        disabled={!block.startTime}
                                                        onChange={(e) =>
                                                            updateBlock(block.id, { endTime: e.target.value })
                                                        }
                                                        className={selectClass}
                                                    >
                                                        <option value="">Select end time</option>
                                                        {TIME_SLOTS.filter(
                                                            (time) =>
                                                                TIME_SLOTS.indexOf(time) >
                                                                TIME_SLOTS.indexOf(block.startTime),
                                                        ).map((time) => (
                                                            <option key={time} value={time}>
                                                                {time}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Room */}
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label>
                                                        Building <span className="text-red-500">*</span>
                                                    </Label>
                                                    <select
                                                        value={block.buildingId}
                                                        disabled={buildingsLoading}
                                                        onChange={(e) =>
                                                            updateBlock(block.id, {
                                                                buildingId: e.target.value,
                                                                classroomId: "",
                                                            })
                                                        }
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
                                                    <Label>
                                                        Classroom <span className="text-red-500">*</span>
                                                    </Label>
                                                    <select
                                                        value={block.classroomId}
                                                        disabled={!block.buildingId || classroomsLoading}
                                                        onChange={(e) =>
                                                            updateBlock(block.id, { classroomId: e.target.value })
                                                        }
                                                        className={selectClass}
                                                    >
                                                        <option value="">
                                                            {!block.buildingId
                                                                ? "Select a building first"
                                                                : rooms.length === 0
                                                                    ? "No classrooms in this building"
                                                                    : "Select a classroom"}
                                                        </option>
                                                        {rooms.map((room: any) => (
                                                            <option key={room.id} value={room.id}>
                                                                {roomLabel(room)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full gap-2 border-dashed"
                                    isDisabled={creating || blocks.length >= dayOptions.length}
                                    onClick={() => setBlocks((prev) => [...prev, newBlock()])}
                                >
                                    <Plus className="h-4 w-4" />
                                    Add another timetable block
                                </Button>

                                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3">
                                    <input
                                        type="checkbox"
                                        checked={multiActive}
                                        onChange={(e) => setMultiActive(e.target.checked)}
                                        className="h-4 w-4 accent-[#00aeef]"
                                    />
                                    <div>
                                        <p className="text-sm font-medium text-slate-800">
                                            Active Schedules
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Enable these schedules immediately
                                        </p>
                                    </div>
                                </label>

                                <div className="flex items-center justify-between gap-3 border-t pt-5">
                                    <p className="text-sm text-muted-foreground">
                                        {totalClasses} class{totalClasses === 1 ? "" : "es"} will be created
                                    </p>

                                    <div className="flex gap-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            isDisabled={creating}
                                            onClick={handleClose}
                                        >
                                            Cancel
                                        </Button>

                                        <Button
                                            type="button"
                                            isDisabled={creating || totalClasses === 0}
                                            onClick={() => void handleMultipleSubmit()}
                                            className="gap-2 bg-[#00aeef] hover:bg-[#0096ce]"
                                        >
                                            {creatingMultiple ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    Creating...
                                                </>
                                            ) : (
                                                <>
                                                    <Plus className="h-4 w-4" />
                                                    Create {totalClasses || ""} Schedule{totalClasses === 1 ? "" : "s"}
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}