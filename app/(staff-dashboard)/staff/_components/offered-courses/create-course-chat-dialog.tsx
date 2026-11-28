"use client";

import {
    AlertTriangle,
    CheckCircle2,
    MessageCircle,
    UsersRound,
} from "lucide-react";

import {
    Dialog,

    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { OfferedCourseDetails } from "@/types/course.types";
import { getInitials, getDesignationLabel } from "../../dashboard/offered-courses/offered-course-utils";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    offeredCourse: OfferedCourseDetails;
    isLoading: boolean;
    onConfirm: () => void;
}

export default function CreateCourseChatDialog({
    open,
    onOpenChange,
    offeredCourse,
    isLoading,
    onConfirm,
}: Props) {
    const { course, instructors, studentRegistrations } = offeredCourse;

    return (
        <Dialog onOpenChange={onOpenChange}>

            <DialogHeader>
                <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-[#E5F7FD] text-[#007FAE]">
                    <MessageCircle className="size-6" />
                </div>

                <DialogTitle className="text-xl font-bold text-[#17364D]">
                    Create Course Chat Group
                </DialogTitle>

                <DialogDescription className="leading-6">
                    Review the assigned teachers and registered students
                    before creating the chat group.
                </DialogDescription>
            </DialogHeader>

            {/* Course information */}
            <div className="rounded-xl border border-[#00AEEF]/20 bg-[#E5F7FD]/50 p-4">
                <p className="font-mono text-xs font-bold text-[#007FAE]">
                    {course.courseCode}
                </p>

                <p className="mt-1 font-semibold text-[#17364D]">
                    {course.title}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    {offeredCourse.academicYear} ·{" "}
                    {offeredCourse.academicTerm}
                </p>
            </div>

            {/* Group summary */}
            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border p-3">
                    <p className="text-xs text-slate-500">
                        Teachers
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#17364D]">
                        {instructors.length}
                    </p>
                    <Badge className="mt-2 border-0 bg-[#E5F7FD] text-[#007FAE] hover:bg-[#E5F7FD]">
                        Group Admins
                    </Badge>
                </div>

                <div className="rounded-xl border p-3">
                    <p className="text-xs text-slate-500">
                        Students
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#17364D]">
                        {studentRegistrations.length}
                    </p>
                    <Badge className="mt-2 border-0 bg-orange-50 text-[#C66A13] hover:bg-orange-50">
                        Group Members
                    </Badge>
                </div>
            </div>

            {/* Assigned teachers */}
            <div>
                <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#17364D]">
                        Assigned Teachers
                    </h3>
                    <span className="text-xs text-slate-400">
                        {instructors.length} assigned
                    </span>
                </div>

                {instructors.length ? (
                    <div className="max-h-36 space-y-2 overflow-y-auto">
                        {instructors.map(({ teacher }) => (
                            <div
                                key={teacher.id}
                                className="flex items-center gap-3 rounded-lg border p-2.5"
                            >
                                <div className="flex size-9 items-center justify-center rounded-full bg-[#E5F7FD] text-xs font-bold text-[#007FAE]">
                                    {getInitials(teacher.user.name)}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-800">
                                        {teacher.user.name}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {getDesignationLabel(teacher.designation)}
                                    </p>
                                </div>

                                <Badge className="border-0 bg-[#E5F7FD] text-[#007FAE] hover:bg-[#E5F7FD]">
                                    Admin
                                </Badge>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
                        No teachers are assigned to this course.
                    </p>
                )}
            </div>

            {/* Student summary */}
            <div>
                <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#17364D]">
                        Registered Students
                    </h3>
                    <span className="text-xs text-slate-400">
                        {studentRegistrations.length} registered
                    </span>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-slate-200 p-3">
                    <UsersRound className="size-5 text-[#00AEEF]" />
                    <p className="text-sm text-slate-600">
                        {studentRegistrations.length} students will be
                        added as group members.
                    </p>
                </div>
            </div>

            <div className="flex gap-2 rounded-xl bg-orange-50 p-3 text-xs leading-5 text-orange-800">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p>
                    Teachers will be added as group administrators, and
                    registered students will be added as members.
                </p>
            </div>

            <DialogFooter className="flex-col gap-2 sm:flex-row">
                <Button
                    type="button"
                    variant="outline"
                    isDisabled={isLoading}
                    onClick={() => onOpenChange(false)}
                >
                    Cancel
                </Button>

                <Button
                    type="button"
                    isDisabled={
                        isLoading ||
                        instructors.length === 0 ||
                        studentRegistrations.length === 0
                    }
                    onClick={onConfirm}
                    className="bg-[#00AEEF] text-white hover:bg-[#0098D1]"
                >
                    {isLoading ? (
                        "Creating group..."
                    ) : (
                        <>
                            <CheckCircle2 className="mr-2 size-4" />
                            Confirm & Create Group
                        </>
                    )}
                </Button>
            </DialogFooter>

        </Dialog>
    );
}