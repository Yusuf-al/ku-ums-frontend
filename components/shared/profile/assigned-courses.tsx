import { BookOpen, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatStatus } from "@/lib/formatStatus";
import type { IAssignedClass } from "@/types/profile.types";
import SectionCard from "./section-card";

/** The courses a teacher teaches now, with the weekly classes */
export default function AssignedCourses({ courses }: { courses: IAssignedClass[] }) {
    return (
        <SectionCard
            icon={BookOpen}
            title="Assigned Classes"
            description="Courses and weekly classes of the running term"
        >
            {!courses.length ? (
                <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                    No classes are assigned at the moment.
                </p>
            ) : (
                <ul className="grid items-start gap-4 lg:grid-cols-2">
                    {courses.map(({ course, discipline, term, ...item }) => (
                        <li key={item.id} className="rounded-xl border border-border p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-primary">{course.courseCode}</p>
                                    <h3 className="mt-0.5 font-semibold text-foreground">{course.title}</h3>
                                </div>
                                {item.isLeadInstructor && <Badge>Lead</Badge>}
                            </div>
                            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                                {Number(course.credit)} credits · {item.academicYear}, {item.academicTerm} ·{" "}
                                {discipline.name} · {term.name}
                            </p>

                            {item.classSchedules.length ? (
                                <ul className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
                                    {item.classSchedules.map((slot) => (
                                        <li key={slot.id} className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                                            <Clock className="size-3.5 text-muted-foreground" />
                                            <span className="w-24 font-medium text-foreground">{formatStatus(slot.day)}</span>
                                            <span className="tabular-nums">
                                                {slot.startTime}–{slot.endTime}
                                            </span>
                                            <span className="text-muted-foreground">Room {slot.classroom.roomNo}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
                                    Not scheduled yet
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </SectionCard>
    );
}
