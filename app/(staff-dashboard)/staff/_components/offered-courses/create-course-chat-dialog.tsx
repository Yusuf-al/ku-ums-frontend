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
                <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
                    <MessageCircle className="size-6" />
                </div>

                <DialogTitle className="text-xl font-bold text-foreground">
                    Create Course Chat Group
                </DialogTitle>

                <DialogDescription className="leading-6">
                    Review the assigned teachers and registered students
                    before creating the chat group.
                </DialogDescription>
            </DialogHeader>

            {/* Course information */}
            <div className="rounded-xl border border-primary/20 bg-secondary/50 p-4">
                <p className="font-mono text-xs font-bold text-primary">
                    {course.courseCode}
                </p>

                <p className="mt-1 font-semibold text-foreground">
                    {course.title}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                    {offeredCourse.academicYear} ·{" "}
                    {offeredCourse.academicTerm}
                </p>
            </div>

            {/* Group summary */}
            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border p-3">
                    <p className="text-xs text-muted-foreground">
                        Teachers
                    </p>
                    <p className="mt-1 text-2xl font-bold text-foreground">
                        {instructors.length}
                    </p>
                    <Badge className="mt-2 border-0 bg-secondary text-primary hover:bg-secondary">
                        Group Admins
                    </Badge>
                </div>

                <div className="rounded-xl border p-3">
                    <p className="text-xs text-muted-foreground">
                        Students
                    </p>
                    <p className="mt-1 text-2xl font-bold text-foreground">
                        {studentRegistrations.length}
                    </p>
                    <Badge className="mt-2 border-0 bg-orange-50 text-accent-foreground hover:bg-orange-50">
                        Group Members
                    </Badge>
                </div>
            </div>

            {/* Assigned teachers */}
            <div>
                <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground">
                        Assigned Teachers
                    </h3>
                    <span className="text-xs text-muted-foreground/70">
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
                                <div className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">
                                    {getInitials(teacher.user.name)}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-foreground">
                                        {teacher.user.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {getDesignationLabel(teacher.designation)}
                                    </p>
                                </div>

                                <Badge className="border-0 bg-secondary text-primary hover:bg-secondary">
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
                    <h3 className="text-sm font-bold text-foreground">
                        Registered Students
                    </h3>
                    <span className="text-xs text-muted-foreground/70">
                        {studentRegistrations.length} registered
                    </span>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-border p-3">
                    <UsersRound className="size-5 text-primary" />
                    <p className="text-sm text-muted-foreground">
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
                >
                    {isLoading ? (
                        "Creating group..."
                    ) : (
                        <>
                            <CheckCircle2 />
                            Confirm & create group
                        </>
                    )}
                </Button>
            </DialogFooter>

        </Dialog>
    );
}