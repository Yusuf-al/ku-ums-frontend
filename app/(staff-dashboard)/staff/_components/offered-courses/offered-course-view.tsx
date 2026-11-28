"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    ArrowLeft,
    BookOpen,
    Building2,
    CalendarDays,
    CheckCircle2,
    GraduationCap,
    Layers,
    Loader2,
    MessageCircle,
    Search,
    ShieldCheck,
    Trash2,
    UserPlus,
    UsersRound,
    X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import AssignInstructorsDialog from "./assign-instructors-dialog";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";

import { OfferedCourseDetails } from "@/types/course.types";
import {
    useRemoveTeacherFromOfferedCourse,
} from "@/hooks/courses.hook";


import {
    cleanDisciplineName,
    DEFAULT_STATUS_STYLE,
    getDesignationLabel,
    getInitials,
    STATUS_STYLES,
} from "../../dashboard/offered-courses/offered-course-utils";
import { useCreateChatGroup } from "@/hooks/chat.hooks";
import CourseHero from "./offered-course-hero";

interface Props {
    offeredCourse: OfferedCourseDetails;
    backHref?: string;
    backLabel?: string;
}

export default function OfferedCourseView({
    offeredCourse,
    backHref,
    backLabel = "Back to courses",
}: Props) {
    const router = useRouter();

    const [assignOpen, setAssignOpen] = useState(false);

    const [teacherToRemove, setTeacherToRemove] = useState<{
        id: string;
        name: string;
    } | null>(null);

    const [chatModalOpen, setChatModalOpen] = useState(false);
    const [studentSearch, setStudentSearch] = useState("");

    const {
        mutateAsync: removeTeacher,
        isPending: isRemoving,
    } = useRemoveTeacherFromOfferedCourse(offeredCourse.id);

    const {
        mutateAsync: createChatGroup,
        isPending: isCreatingChatGroup,
    } = useCreateChatGroup();

    const { id, course, discipline, term, instructors } = offeredCourse;

    const courseDisciplineName = course.discipline?.name
    const courseDisciplineId = course.disciplineId

    console.log("offered Course", courseDisciplineName)

    // Assumes the API returns studentRegistrations in OfferedCourseDetails.
    const students = offeredCourse.studentRegistrations ?? [];

    const statusKey = offeredCourse.status?.toUpperCase() ?? "";
    const statusStyle =
        STATUS_STYLES[statusKey] ?? DEFAULT_STATUS_STYLE;

    // Filter students by name, student ID, email, or discipline.
    const filteredStudents = useMemo(() => {
        const search = studentSearch.trim().toLowerCase();

        if (!search) return students;

        return students.filter(({ registration }) => {
            const name = registration.student.user.name?.toLowerCase() ?? "";
            const studentId = registration.student.studentId?.toLowerCase() ?? "";
            const email = registration.student.user.email?.toLowerCase() ?? "";
            const disciplineName =
                registration.student.discipline?.name?.toLowerCase() ?? "";

            return (
                name.includes(search) ||
                studentId.includes(search) ||
                email.includes(search) ||
                disciplineName.includes(search)
            );
        });
    }, [students, studentSearch]);

    const handleConfirmRemove = async () => {
        if (!teacherToRemove) return;

        try {
            await removeTeacher({
                teacherId: teacherToRemove.id,
            });

            toast.success(
                `${teacherToRemove.name} removed from this course.`,
            );

            setTeacherToRemove(null);
            router.refresh();
        } catch (error) {
            console.error("Remove instructor error:", error);
            toast.error("Failed to remove instructor.");
        }
    };

    // Create chat group only after the user confirms.
    const handleCreateChatGroup = async () => {
        try {
            await createChatGroup({ offeredCourseId: id });

            toast.success("Course chat group created successfully!");

            setChatModalOpen(false);
            router.refresh();
        } catch (error) {
            console.error("Create chat group error:", error);
            toast.error("Failed to create course chat group.");
        }
    };

    return (
        <main className="min-h-screen bg-slate-50/70">
            <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">

                {/* Page heading */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-cyan-100 p-2.5 text-cyan-800">
                            <BookOpen className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Offered Course
                            </h2>

                            <p className="text-sm text-slate-500">
                                Course details, instructors and students
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {
                            !offeredCourse.chatGroup && <Button
                                type="button"
                                onClick={() => setChatModalOpen(true)}
                                className="bg-[#00AEEF] text-white hover:bg-[#0095CC]"
                            >
                                <MessageCircle className="mr-2 h-4 w-4" />
                                Create Chat Group
                            </Button>
                        }


                        {backHref && (
                            <Button
                                variant="outline"
                            >
                                <Link href={backHref} className="flex justify-between gap-1">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    <span>
                                        {backLabel}
                                    </span>
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Course hero card */}
                {/* <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
                    <div className="bg-gradient-to-r from-cyan-700 via-cyan-600 to-teal-500 px-5 py-6 text-white sm:px-8 sm:py-8">
                        <p className="font-mono text-sm font-semibold tracking-wide text-cyan-100">
                            {course.courseCode}
                        </p>

                        <h1 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl">
                            {course.title}
                        </h1>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <Badge
                                variant="outline"
                                className={`rounded-full bg-white ${statusStyle.badge}`}
                            >
                                <span
                                    className={`mr-1.5 h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                                />
                                {offeredCourse.status.replaceAll("_", " ")}
                            </Badge>

                            <Badge
                                variant="outline"
                                className="rounded-full border-white/40 bg-white/15 text-white"
                            >
                                {offeredCourse.isCompulsory
                                    ? "Compulsory"
                                    : "Optional"}
                            </Badge>
                        </div>
                    </div>

                    <CardContent className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
                        <InfoItem
                            icon={<GraduationCap className="h-4 w-4" />}
                            label="Credit"
                            value={`${course.credit} credits`}
                        />

                        <InfoItem
                            icon={<Layers className="h-4 w-4" />}
                            label="Academic year"
                            value={offeredCourse.academicYear}
                        />

                        <InfoItem
                            icon={<CalendarDays className="h-4 w-4" />}
                            label="Term"
                            value={`${offeredCourse.academicTerm} · ${term.year}`}
                        />

                        <InfoItem
                            icon={<CalendarDays className="h-4 w-4" />}
                            label="Academic session"
                            value={term.academicSession}
                        />
                    </CardContent>
                </Card> */}
                <CourseHero
                    courseCode={course.courseCode}
                    title={course.title}
                    status={offeredCourse.status}
                    statusStyle={statusStyle}
                    isCompulsory={offeredCourse.isCompulsory}
                    credit={course.credit}
                    academicYear={offeredCourse.academicYear}
                    academicTerm={offeredCourse.academicTerm}
                    termYear={term.year}
                    academicSession={term.academicSession}
                />

                {/* Instructors and discipline */}
                <div className="grid items-stretch gap-6 xl:grid-cols-3">

                    {/* Instructors */}
                    <Card className="flex flex-col rounded-2xl border-slate-200 shadow-sm xl:col-span-2">
                        <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                                        <UsersRound className="h-5 w-5" />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            Instructors
                                        </h2>

                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {instructors.length} assigned to this course
                                        </p>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    className="bg-[#00AEEF] hover:bg-[#0095CC]"
                                    onClick={() => setAssignOpen(true)}
                                >
                                    <UserPlus className="mr-2 h-4 w-4" />
                                    Add instructors
                                </Button>
                            </div>

                            {instructors.length > 0 ? (
                                <ul className="grid gap-3 sm:grid-cols-2">
                                    {instructors.map(({ teacher }) => (
                                        <li
                                            key={teacher.id}
                                            className="group flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition-colors hover:border-cyan-200 hover:bg-cyan-50/30"
                                        >
                                            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#E5F7FD] text-sm font-bold text-[#007FAE]">
                                                {getInitials(teacher.user.name)}
                                            </span>

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-semibold text-slate-800">
                                                    {teacher.user.name}
                                                </p>

                                                <p className="truncate text-xs font-semibold text-[#007FAE]">
                                                    {getDesignationLabel(teacher.designation)}
                                                </p>

                                                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                                                    ID: {teacher.employeeOId}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setTeacherToRemove({
                                                        id: teacher.id,
                                                        name: teacher.user.name,
                                                    })
                                                }
                                                aria-label={`Remove ${teacher.user.name} from this course`}
                                                title="Remove instructor"
                                                className="shrink-0 rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <EmptyState
                                    icon={<UsersRound className="h-5 w-5" />}
                                    title="No instructors assigned yet"
                                    description={`Add teachers from ${cleanDisciplineName(
                                        discipline.name,
                                    )} to teach this course.`}
                                />
                            )}
                        </CardContent>
                    </Card>

                    {/* Discipline */}
                    <Card className="flex flex-col rounded-2xl border-slate-200 shadow-sm">
                        <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                                    <Building2 className="h-5 w-5" />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Discipline
                                    </h2>

                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Offering department
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="rounded-lg bg-slate-50 p-3.5">
                                    <p className="text-xs font-medium text-slate-500">
                                        Name
                                    </p>

                                    <p className="mt-1.5 text-sm font-semibold text-slate-800">
                                        {cleanDisciplineName(discipline.name)}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-slate-50 p-3.5">
                                    <p className="text-xs font-medium text-slate-500">
                                        Code
                                    </p>

                                    <p className="mt-1.5 text-sm font-semibold text-slate-800">
                                        {discipline.code}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Registered students */}
                <Card className="rounded-2xl border-slate-200 shadow-sm">
                    <CardContent className="p-5 sm:p-6">
                        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-orange-50 p-2.5 text-[#F58220]">
                                    <GraduationCap className="h-5 w-5" />
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Registered Students
                                    </h2>

                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {students.length} students registered for this course
                                    </p>
                                </div>
                            </div>

                            <div className="relative w-full sm:max-w-xs">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                <Input
                                    value={studentSearch}
                                    onChange={(event) =>
                                        setStudentSearch(event.target.value)
                                    }
                                    placeholder="Search students..."
                                    className="rounded-lg pl-9"
                                />
                            </div>
                        </div>

                        {filteredStudents.length > 0 ? (
                            <div className="overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full min-w-[750px] text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3 font-semibold">
                                                Student
                                            </th>

                                            <th className="px-4 py-3 font-semibold">
                                                Student ID
                                            </th>

                                            <th className="px-4 py-3 font-semibold">
                                                Discipline
                                            </th>

                                            <th className="px-4 py-3 font-semibold">
                                                Admission Session
                                            </th>

                                            <th className="px-4 py-3 font-semibold">
                                                Email
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredStudents.map(({ id, registration }) => (
                                            <tr
                                                key={id}
                                                className="transition-colors hover:bg-slate-50/70"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-9 w-9">
                                                            <AvatarImage
                                                                src={
                                                                    registration.student.user.profileImage ??
                                                                    undefined
                                                                }
                                                                alt={registration.student.user.name}
                                                            />

                                                            <AvatarFallback className="bg-cyan-50 text-xs font-semibold text-cyan-700">
                                                                {getInitials(registration.student.user.name)}
                                                            </AvatarFallback>
                                                        </Avatar>

                                                        <span className="font-medium text-slate-800">
                                                            {registration.student.user.name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#007FAE]">
                                                    {registration.student.studentId}
                                                </td>

                                                <td className="px-4 py-3 text-slate-600">
                                                    {registration.student.discipline?.name
                                                        ? cleanDisciplineName(
                                                            registration.student.discipline.name,
                                                        )
                                                        : "—"}
                                                </td>

                                                <td className="px-4 py-3 text-slate-600">
                                                    {registration.student.admissionSession ?? "—"}
                                                </td>

                                                <td className="px-4 py-3 text-slate-600">
                                                    {registration.student.user.email}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyState
                                icon={<GraduationCap className="h-5 w-5" />}
                                title={
                                    students.length > 0
                                        ? "No students found"
                                        : "No registered students"
                                }
                                description={
                                    students.length > 0
                                        ? "Try searching with a different name, ID, or email."
                                        : "Students registered for this offered course will appear here."
                                }
                            />
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Assign instructors */}
            <AssignInstructorsDialog
                open={assignOpen}
                onOpenChange={setAssignOpen}
                offeredCourseId={offeredCourse.id}
                disciplineId={courseDisciplineId!}
                disciplineName={cleanDisciplineName(courseDisciplineName)}
                assignedTeacherIds={offeredCourse.instructorIds}
            />

            {/* Remove instructor confirmation */}
            <ConfirmSubmitDialog
                open={teacherToRemove !== null}
                onOpenChange={(open) => {
                    if (!open && !isRemoving) {
                        setTeacherToRemove(null);
                    }
                }}
                onConfirm={handleConfirmRemove}
                isLoading={isRemoving}
                title="Remove instructor"
                description={`Are you sure you want to remove ${teacherToRemove?.name ?? "this teacher"
                    } from ${course.courseCode} – ${course.title}?`}
                confirmText="Remove"
            />

            {/* Create chat group custom modal overlay */}
            {chatModalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isCreatingChatGroup
                        ) {
                            setChatModalOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-chat-title"
                        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        {/* Modal header */}
                        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                            <div className="flex items-start gap-3">
                                <div className="rounded-xl bg-cyan-50 p-3 text-[#00AEEF]">
                                    <MessageCircle className="h-5 w-5" />
                                </div>

                                <div>
                                    <h2
                                        id="create-chat-title"
                                        className="text-lg font-bold text-slate-900"
                                    >
                                        Create Course Chat Group
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Review the course members before creating the group.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={isCreatingChatGroup}
                                onClick={() => setChatModalOpen(false)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label="Close modal"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal body */}
                        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">

                            {/* Course information */}
                            <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#007FAE]">
                                    <BookOpen className="h-4 w-4" />
                                    Course Information
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <ModalInfo
                                        label="Course"
                                        value={course.title}
                                    />

                                    <ModalInfo
                                        label="Course Code"
                                        value={course.courseCode}
                                    />

                                    <ModalInfo
                                        label="Discipline"
                                        value={cleanDisciplineName(
                                            discipline.name,
                                        )}
                                    />

                                    <ModalInfo
                                        label="Academic Session"
                                        value={term.academicSession}
                                    />
                                </div>
                            </div>

                            {/* Instructors preview */}
                            <section>
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                                        <UsersRound className="h-4 w-4 text-[#00AEEF]" />
                                        Assigned Instructors
                                    </h3>

                                    <Badge className="bg-cyan-50 text-[#007FAE] hover:bg-cyan-50">
                                        {instructors.length} instructors
                                    </Badge>
                                </div>

                                {instructors.length > 0 ? (
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {instructors.map(({ teacher }) => (
                                            <div
                                                key={teacher.id}
                                                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                                            >
                                                <Avatar className="h-10 w-10">
                                                    <AvatarFallback className="bg-cyan-50 text-xs font-semibold text-cyan-700">
                                                        {getInitials(
                                                            teacher.user.name,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {teacher.user.name}
                                                    </p>

                                                    <p className="truncate text-xs text-slate-500">
                                                        {getDesignationLabel(
                                                            teacher.designation,
                                                        )}
                                                    </p>
                                                </div>

                                                <Badge className="shrink-0 bg-orange-50 text-[#C66A12] hover:bg-orange-50">
                                                    <ShieldCheck className="mr-1 h-3 w-3" />
                                                    Admin
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="rounded-lg border border-dashed p-4 text-center text-sm text-slate-500">
                                        No instructors are assigned to this course.
                                    </p>
                                )}
                            </section>

                            {/* Students preview */}
                            <section>
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                                        <GraduationCap className="h-4 w-4 text-[#F58220]" />
                                        Registered Students
                                    </h3>

                                    <Badge className="bg-orange-50 text-[#C66A12] hover:bg-orange-50">
                                        {students.length} students
                                    </Badge>
                                </div>

                                {students.length > 0 ? (
                                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                                        {students.map(({ id, registration }) => (
                                            <div
                                                key={id}
                                                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                                            >
                                                <Avatar className="h-9 w-9">
                                                    <AvatarImage
                                                        src={
                                                            registration.student.user.profileImage ??
                                                            undefined
                                                        }
                                                        alt={registration.student.user.name}
                                                    />

                                                    <AvatarFallback className="bg-orange-50 text-xs font-semibold text-orange-700">
                                                        {getInitials(
                                                            registration.student.user.name,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {registration.student.user.name}
                                                    </p>

                                                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                                                        {registration.student.studentId}
                                                    </p>
                                                </div>

                                                <Badge
                                                    variant="outline"
                                                    className="shrink-0 border-slate-200 text-slate-500"
                                                >
                                                    Member
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="rounded-lg border border-dashed p-4 text-center text-sm text-slate-500">
                                        No registered students were found.
                                    </p>
                                )}
                            </section>

                            {/* Confirmation note */}
                            <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                                <div>
                                    <p className="text-sm font-semibold text-amber-900">
                                        Ready to create the group?
                                    </p>

                                    <p className="mt-1 text-xs leading-relaxed text-amber-800">
                                        Assigned instructors will be added as
                                        administrators, and registered students
                                        will be added as group members.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Modal footer */}
                        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                            <Button
                                type="button"
                                variant="outline"
                                isDisabled={isCreatingChatGroup}
                                onClick={() => setChatModalOpen(false)}
                                className="rounded-lg"
                            >
                                Cancel
                            </Button>

                            <Button
                                type="button"
                                isDisabled={isCreatingChatGroup}
                                onClick={handleCreateChatGroup}
                                className="rounded-lg bg-[#00AEEF] text-white hover:bg-[#0095CC]"
                            >
                                {isCreatingChatGroup ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Creating group...
                                    </>
                                ) : (
                                    <>
                                        <MessageCircle className="mr-2 h-4 w-4" />
                                        Confirm & Create Group
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}

/* --------------------------------
   Reusable information item
--------------------------------- */

function InfoItem({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-slate-500">{label}</p>

                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value}
                </p>
            </div>
        </div>
    );
}

/* --------------------------------
   Empty state
--------------------------------- */

function EmptyState({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                {icon}
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-700">
                {title}
            </p>

            <p className="mt-1 text-sm text-slate-500">
                {description}
            </p>
        </div>
    );
}

/* --------------------------------
   Modal information item
--------------------------------- */

function ModalInfo({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div>
            <p className="text-xs text-slate-500">{label}</p>

            <p className="mt-1 text-sm font-semibold text-slate-800">
                {value}
            </p>
        </div>
    );
}