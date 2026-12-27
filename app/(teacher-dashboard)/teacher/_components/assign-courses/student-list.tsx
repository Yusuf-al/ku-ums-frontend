import { UsersRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { AssignedCourseStudent } from "@/types/assesment.types";
import { getInitials } from "@/app/(staff-dashboard)/staff/dashboard/offered-courses/offered-course-utils";


interface Props {
    registrations: AssignedCourseStudent[];
}

export default function StudentList({ registrations }: Props) {
    // Flatten the nested registration data and sort by UID (roll order)
    const students = registrations
        .map((item) => item.registration.student)
        .sort((a, b) =>
            a.user.uid.localeCompare(b.user.uid, undefined, { numeric: true })
        );

    return (
        <Card className="gap-0 py-0">
            <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-secondary p-2.5 text-primary">
                        <UsersRound className="h-5 w-5" />
                    </div>

                    <div>
                        <h2 className="font-bold text-foreground">Students</h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {students.length} enrolled
                        </p>
                    </div>
                </div>

                {students.length > 0 ? (
                    <ul className="max-h-[560px] divide-y divide-border overflow-y-auto rounded-xl border border-border">
                        {students.map((student, index) => (
                            <li
                                key={student.id}
                                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                            >
                                <span className="w-6 shrink-0 text-center text-xs font-semibold text-muted-foreground/70">
                                    {index + 1}
                                </span>

                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">
                                    {getInitials(student.user.name)}
                                </span>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-foreground">
                                        {student.user.name}
                                    </p>
                                    <p className="font-mono text-[11px] text-muted-foreground/70">
                                        UID: {student.user.uid}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="rounded-xl border border-dashed p-8 text-center">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground/70">
                            <UsersRound className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-sm font-semibold text-foreground">
                            No students enrolled
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Students will appear here once they register for this course.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}