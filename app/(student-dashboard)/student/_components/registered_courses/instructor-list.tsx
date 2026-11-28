import { IInstructor } from "@/types/course.types";
import { UserRound, Users } from "lucide-react";


interface InstructorListProps {
    instructors?: IInstructor[];
    /** Used when only ids are available, so the count can still be shown. */
    instructorIds?: string[];
}

const getInitials = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

export default function InstructorList({
    instructors = [],
    instructorIds = [],
}: InstructorListProps) {
    return (
        <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Users className="size-3.5" />
                {instructors.length > 1 ? "Instructors" : "Instructor"}
            </p>

            {instructors.length > 0 ? (
                <ul className="space-y-2">
                    {instructors.map((instructor) => (
                        <li
                            key={instructor.id}
                            className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#075477] text-xs font-bold text-white">
                                {getInitials(instructor.name) || <UserRound className="size-4" />}
                            </span>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-slate-800">
                                    {instructor.name}
                                </p>
                                {(instructor.designation || instructor.email) && (
                                    <p className="truncate text-xs text-slate-500">
                                        {instructor.designation ?? instructor.email}
                                    </p>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-xs text-slate-500">
                    {instructorIds.length > 0
                        ? `${instructorIds.length} instructor(s) assigned`
                        : "No instructor assigned yet"}
                </p>
            )}
        </div>
    );
}