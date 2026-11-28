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
        <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                        <UsersRound className="h-5 w-5" />
                    </div>

                    <div>
                        <h2 className="font-bold text-slate-900">Students</h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {students.length} enrolled
                        </p>
                    </div>
                </div>

                {students.length > 0 ? (
                    <ul className="max-h-[560px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                        {students.map((student, index) => (
                            <li
                                key={student.id}
                                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
                            >
                                <span className="w-6 shrink-0 text-center text-xs font-semibold text-slate-400">
                                    {index + 1}
                                </span>

                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E5F7FD] text-xs font-bold text-[#007FAE]">
                                    {getInitials(student.user.name)}
                                </span>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-800">
                                        {student.user.name}
                                    </p>
                                    <p className="font-mono text-[11px] text-slate-400">
                                        UID: {student.user.uid}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="rounded-xl border border-dashed p-8 text-center">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                            <UsersRound className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-sm font-semibold text-slate-700">
                            No students enrolled
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Students will appear here once they register for this course.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}