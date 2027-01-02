"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
    AlertCircle,
    CheckCircle2,
    ClipboardCheck,
    Loader2,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import {
    useCheckedMarkedAttendace,
    useCourseAttendanceSummary,
    useCreateAttendance,
} from "@/hooks/attendance.hook";

import { useSingleOfferedCourse } from "@/hooks/courses.hook";
import { useClassScheduleById } from "@/hooks/cs.hooks";

import type { OfferedCourseDetails } from "@/types/course.types";

import type {
    AttendanceStatus,
    ICheckMarkedAttendance,
    ICheckMarkedAttendanceResponse,
    ICreateAttendance,
} from "@/types/attendance.types";

import AttendanceStudentTable from "../../../_components/attendance/attendance-student-table";
import AttendanceConfirmDialog from "../../../_components/attendance/attendance-confirm-dialog";
import AttendanceSessionBanner from "../../../_components/attendance/attendance-session-banner";
import { classesOnDate, takesPlace } from "@/lib/class-changes";
import { ClassScheduleItem } from "@/types/schedule.types";
import StudentAttendanceHistoryDialog from "../../../_components/attendance/student-attendance-history-dialog";
import BackButton from "@/components/shared/BackButton";



const SCHEDULE_PAGE = "/teacher/dashboard/schedule";

// Use browser-local date instead of UTC date.
const getLocalDate = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};


const normalizeAttendanceResponse = (
    response: any,
): ICheckMarkedAttendanceResponse => {
    return (
        response?.data?.data ??
        response?.data ??
        response
    ) as ICheckMarkedAttendanceResponse;
};


export default function OfferedCourseAttendancePage() {
    const params = useParams<{ classScheduleId: string }>();
    const router = useRouter();

    const classScheduleId = params.classScheduleId;


    const {
        data: scheduleResponse,
        isPending: scheduleLoading,
        isError: scheduleError,
    } = useClassScheduleById(classScheduleId);

    const weeklyClass: ClassScheduleItem | undefined =
        scheduleResponse?.data;

    // A moved class has another time and room today
    const classesToday = weeklyClass
        ? classesOnDate([weeklyClass], getLocalDate())
        : [];
    const todaysClass = classesToday.find(takesPlace);
    const schedule: ClassScheduleItem | undefined =
        todaysClass ?? weeklyClass;

    const offeredCourseId = schedule?.offeredCourse.id ?? "";

    const {
        data: courseResponse,
        isPending: courseLoading,
        isError: courseError,
        refetch: refetchCourse,
    } = useSingleOfferedCourse(offeredCourseId);

    const course: OfferedCourseDetails | undefined =
        courseResponse?.data;

    const students = course?.studentRegistrations ?? [];

    const {
        mutateAsync: createAttendance,
        isPending: attendanceSubmitting,
    } = useCreateAttendance();

    const {
        mutateAsync: checkMarkedAttendance,
        isPending: attendanceLoading,
    } = useCheckedMarkedAttendace(classScheduleId);

    const [attendance, setAttendance] = useState<
        Record<string, AttendanceStatus>
    >({});

    const [isAttendanceMarked, setIsAttendanceMarked] =
        useState(false);

    const [attendanceCheckDone, setAttendanceCheckDone] =
        useState(false);

    const [markedSession, setMarkedSession] =
        useState<ICheckMarkedAttendanceResponse["session"]>(null);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [showUnmarked, setShowUnmarked] = useState(false);
    const [historyStudent, setHistoryStudent] = useState<{
        id: string;
        name: string;
        code: string;
    } | null>(null);
    const closeHistory = useCallback(() => setHistoryStudent(null), []);

    const summary = useCourseAttendanceSummary(offeredCourseId);

    useEffect(() => {
        if (!schedule || !course) return;

        let isMounted = true;

        const checkAttendance = async () => {
            setAttendanceCheckDone(false);
            setIsAttendanceMarked(false);
            setMarkedSession(null);

            try {
                const payload: ICheckMarkedAttendance = {
                    courseId: schedule.offeredCourse.id,
                    sessionDate: getLocalDate(),
                    startTime: schedule.startTime,
                    endTime: schedule.endTime,
                };

                const response = await checkMarkedAttendance(payload);

                const result = normalizeAttendanceResponse(response);

                if (!isMounted) return;

                const attendanceMap: Record<string, AttendanceStatus> = {};

                // Map existing attendance using student database IDs.
                if (result.alreadyMarked) {
                    result.students.forEach((item) => {
                        attendanceMap[item.student.id] = item.status;
                    });

                    setIsAttendanceMarked(true);
                    setMarkedSession(result.session);
                } else {
                    setIsAttendanceMarked(false);
                    setMarkedSession(null);
                }

                // Include all registered students.
                // Any student without a saved record stays NOT_MARKED.
                course.studentRegistrations.forEach((item) => {
                    const studentId = item.registration.student.id;

                    attendanceMap[studentId] ??= "NOT_MARKED";
                });

                setAttendance(attendanceMap);
                setAttendanceCheckDone(true);
            } catch (error) {
                console.error("Attendance check error:", error);

                if (isMounted) {
                    toast.error("Unable to check existing attendance.");
                    setAttendanceCheckDone(false);
                }
            }
        };

        checkAttendance();

        return () => {
            isMounted = false;
        };
    }, [schedule?.id, course?.id, checkMarkedAttendance]);


    const blockedIds = new Set(
        summary.data?.filter((item) => item.isBlocked).map((item) => item.studentId),
    );

    // The backend records blocked students as absent, whatever is sent
    const statusOf = (studentId: string): AttendanceStatus =>
        !isAttendanceMarked && blockedIds.has(studentId)
            ? "ABSENT"
            : attendance[studentId] ?? "NOT_MARKED";

    const hasSelection = students.some(({ registration: { student } }) =>
        !blockedIds.has(student.id) && statusOf(student.id) !== "NOT_MARKED",
    );

    const totalStudents = students.length;

    const countOf = (status: AttendanceStatus) =>
        students.filter(
            (item) =>
                statusOf(item.registration.student.id) === status,
        ).length;

    const presentCount = countOf("PRESENT");
    const absentCount = countOf("ABSENT");
    const notMarkedCount = countOf("NOT_MARKED");

    const handleStatusChange = (
        studentId: string,
        status: AttendanceStatus,
    ) => {
        if (isAttendanceMarked) return;

        setAttendance((previous) => ({
            ...previous,
            [studentId]: status,
        }));
    };

    const handleMarkAllPresent = () => {
        if (isAttendanceMarked) return;

        const updatedAttendance: Record<string, AttendanceStatus> = {};

        students.forEach((item) => {
            updatedAttendance[item.registration.student.id] = "PRESENT";
        });

        setAttendance(updatedAttendance);

        toast.success(
            blockedIds.size
                ? "All students marked as present, except blocked ones."
                : "All students marked as present.",
        );
    };

    const handleClear = () => {
        if (isAttendanceMarked) return;

        setAttendance({});
        setShowUnmarked(false);
    };

    // --------------------------------------------------
    // 8. Open confirmation dialog
    // --------------------------------------------------

    const handleOpenConfirmation = () => {
        if (isAttendanceMarked) {
            toast.error("Attendance has already been submitted.");
            return;
        }

        if (!students.length) {
            toast.error("There are no registered students.");
            return;
        }

        if (notMarkedCount > 0) {
            setShowUnmarked(true);
            toast.error(
                `${notMarkedCount} student(s) are not marked yet. Please mark everyone.`,
            );
            return;
        }

        setConfirmOpen(true);
    };

    // --------------------------------------------------
    // 9. Submit attendance
    // --------------------------------------------------

    const handleConfirmSubmit = async () => {
        if (!schedule || isAttendanceMarked) return;

        const payload: ICreateAttendance = {
            offeredCourseId: schedule.offeredCourse.id,
            classScheduleId: schedule.id,

            attendances: students.map((item) => ({
                studentId: item.registration.student.id,
                status: statusOf(
                    item.registration.student.id,
                ) as Exclude<AttendanceStatus, "NOT_MARKED">,
            })),
        };

        try {
            await createAttendance(payload);

            toast.success("Attendance submitted successfully.");

            setConfirmOpen(false);
            // Lock the table now; router.refresh() would not rerun the check
            setIsAttendanceMarked(true);
        } catch (error) {
            console.error("Attendance submission error:", error);

            toast.error(
                error instanceof Error && error.message
                    ? error.message
                    : "Failed to submit attendance.",
            );

            // The list may have changed meanwhile. The marks made so far are kept
            setConfirmOpen(false);
            void refetchCourse();
            void summary.refetch();
        }
    };

    if (
        scheduleLoading ||
        (schedule && courseLoading)
    ) {
        return (
            <div className="space-y-5">
                <div className="h-8 w-64 animate-pulse rounded bg-muted" />
                <div className="h-36 animate-pulse rounded-xl border bg-muted/40" />
                <div className="h-64 animate-pulse rounded-xl border bg-muted/40" />
            </div>
        );
    }


    if (scheduleError || !schedule || courseError || !course) {
        return (
            <div>
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
                    <AlertCircle className="mb-3 h-10 w-10 text-destructive" />

                    <h2 className="font-semibold">
                        Unable to Load Attendance Information
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        The class schedule or its course could not be loaded.
                    </p>

                    <Button
                        className="mt-4"
                        variant="outline"
                        onClick={() => router.push(SCHEDULE_PAGE)}
                    >
                        Back to class schedule
                    </Button>
                </div>
            </div>
        );
    }

    const isScheduledToday = Boolean(todaysClass);

    return (
        <div className="space-y-6">
            <BackButton href={SCHEDULE_PAGE}>Back to class schedule</BackButton>

            {/* Course + class schedule banner */}

            <AttendanceSessionBanner
                course={course}
                schedule={schedule}
                totalStudents={totalStudents}
                isScheduledToday={isScheduledToday}
                isChangedToday={!isScheduledToday && classesToday.length > 0}
            />

            {/* Attendance check loading */}

            {!attendanceCheckDone ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border bg-card p-8 text-sm text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Checking existing attendance...
                </div>
            ) : (
                <>
                    {/* Already marked status banner */}

                    {isAttendanceMarked && (
                        <div className="flex items-start gap-3 rounded-xl border border-green-500/30 bg-green-500/5 p-4">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />

                            <div>
                                <h3 className="font-semibold text-green-700">
                                    Attendance Already Submitted
                                </h3>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Attendance has already been marked for this session.
                                    The records below are read-only.
                                </p>

                                {markedSession && (
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Session: {markedSession.startTime} -{" "}
                                        {markedSession.endTime}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* New attendance banner */}

                    {!isAttendanceMarked && (
                        <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-secondary0/5 p-4">
                            <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

                            <div>
                                <h3 className="font-semibold">
                                    Attendance Not Marked
                                </h3>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Select the attendance status for each registered
                                    student and submit when finished.
                                </p>
                            </div>
                        </div>
                    )}

                    <AttendanceStudentTable
                        students={students}
                        statusOf={statusOf}
                        blockedIds={blockedIds}
                        readOnly={isAttendanceMarked}
                        onStatusChange={handleStatusChange}
                        onMarkAllPresent={handleMarkAllPresent}
                        onClear={handleClear}
                        canClear={hasSelection && !attendanceSubmitting}
                        summaries={summary.data}
                        summaryState={
                            summary.isError ? "error" : summary.isPending ? "loading" : "ready"
                        }
                        onViewHistory={setHistoryStudent}
                        highlightUnmarked={showUnmarked}
                    />

                    <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="font-semibold">
                                Attendance Summary
                            </h3>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Present: {presentCount} | Absent: {absentCount} |
                                Not marked: {notMarkedCount}
                            </p>
                            {showUnmarked && notMarkedCount > 0 && (
                                <p role="alert" className="mt-1 text-sm font-medium text-amber-700">
                                    Mark the highlighted students before submitting.
                                </p>
                            )}
                        </div>

                        {!isAttendanceMarked && (
                            <Button
                                onClick={handleOpenConfirmation}
                                isDisabled={
                                    attendanceSubmitting ||
                                    attendanceLoading ||
                                    students.length === 0
                                }
                            >
                                Review & submit attendance
                            </Button>
                        )}
                    </div>
                </>
            )}

            <StudentAttendanceHistoryDialog
                offeredCourseId={offeredCourseId}
                courseLabel={`${course.course.courseCode} ${course.course.title}`}
                student={historyStudent}
                onClose={closeHistory}
            />

            {/* Confirmation dialog */}

            {!isAttendanceMarked && (
                <AttendanceConfirmDialog
                    open={confirmOpen}
                    onOpenChange={setConfirmOpen}
                    totalStudents={totalStudents}
                    presentCount={presentCount}
                    absentCount={absentCount}
                    notMarkedCount={notMarkedCount}
                    isLoading={attendanceSubmitting}
                    onConfirm={handleConfirmSubmit}
                />
            )}
        </div>
    );
}