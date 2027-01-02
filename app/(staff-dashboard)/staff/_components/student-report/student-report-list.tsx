"use client";

import { useState } from "react";
import { BellRing, ChevronDown } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import ButtonLink from "@/components/shared/ButtonLink";
import StudentAvatar from "@/components/shared/StudentAvatar";
import { Button } from "@/components/ui/button";
import { LEVEL_COLORS, type AttendanceLevel } from "@/lib/attendance.utils";
import { getLowCourses, REPORT_STATUS } from "@/lib/studentReport.utils";
import type { IReportStudent } from "@/types/studentReport.types";
import ReportCourseTable from "./report-course-table";

/** One line per student on a wide screen, a card on a phone */
const GRID = "lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.5fr)_auto] lg:items-center lg:gap-5";

interface Props {
    students: IReportStudent[];
    studentsHref: string | null;
    onNotify: (student: IReportStudent) => void;
}

export default function StudentReportList({ students, studentsHref, onNotify }: Props) {
    const [openId, setOpenId] = useState<string | null>(null);

    return (
        <>
            <div
                aria-hidden
                className={`hidden border-b border-border bg-muted/50 px-5 py-3 text-xs font-semibold text-muted-foreground ${GRID}`}
            >
                <span>Student</span>
                <span>Attendance</span>
                <span>CT / assessments</span>
                <span>Status</span>
                <span className="w-[244px]">Action</span>
            </div>

            <ul className="divide-y divide-border">
                {students.map((student) => {
                    const isOpen = openId === student.id;

                    return (
                        <li key={student.id}>
                            <div className={`space-y-4 px-5 py-4 lg:space-y-0 ${GRID}`}>
                                <div className="flex min-w-0 items-center gap-3">
                                    <StudentAvatar name={student.name} image={student.profileImage} />
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-foreground">{student.name}</p>
                                        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                                            {[
                                                student.studentId,
                                                student.academicYear,
                                                student.academicTerm,
                                                student.admissionSession && `Session ${student.admissionSession}`,
                                            ]
                                                .filter(Boolean)
                                                .join(" · ")}
                                        </p>
                                    </div>
                                </div>
                                <AttendanceSummary student={student} />
                                <AssessmentSummary student={student} />
                                <StatusSummary student={student} />

                                <div className="flex items-center gap-2 lg:w-[244px]">
                                    <Button variant="outline" size="sm" onClick={() => onNotify(student)}>
                                        <BellRing />
                                        Notify student
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-expanded={isOpen}
                                        aria-label={`${isOpen ? "Hide" : "Show"} the courses of ${student.name}`}
                                        onClick={() => setOpenId(isOpen ? null : student.id)}
                                    >
                                        <ChevronDown className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                                    </Button>
                                </div>
                            </div>

                            {isOpen && (
                                <div className="space-y-4 bg-muted/50 px-5 pb-5 pt-4">
                                    <ReportCourseTable courses={student.courses} />
                                    {studentsHref && (
                                        <ButtonLink
                                            href={`${studentsHref}/${student.id}`}
                                            variant="outline"
                                            size="sm"
                                        >
                                            View profile
                                        </ButtonLink>
                                    )}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

const textColor = (level: AttendanceLevel | null) =>
    level ? LEVEL_COLORS[level].text : "text-muted-foreground";

/** On a phone there is no table header, so each value brings its own label */
function MobileLabel({ children }: { children: string }) {
    return <p className="mb-1 text-xs font-semibold text-muted-foreground lg:hidden">{children}</p>;
}

function AttendanceSummary({ student: { attendance } }: { student: IReportStudent }) {
    const { attended, totalClasses, percentage, marks, level } = attendance;

    return (
        <div>
            <MobileLabel>Attendance</MobileLabel>
            {percentage === null || !level ? (
                <p className="text-xs text-muted-foreground">No classes yet</p>
            ) : (
                <>
                    <p className="flex items-baseline justify-between gap-2 text-xs tabular-nums text-muted-foreground">
                        <span className={`text-sm font-semibold ${textColor(level)}`}>{percentage}%</span>
                        {attended} of {totalClasses} classes
                    </p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                            className={`h-full rounded-full ${LEVEL_COLORS[level].bar}`}
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                </>
            )}
            {marks !== null && (
                <p className="mt-1.5 text-xs tabular-nums text-muted-foreground">
                    Marks <span className="font-semibold text-foreground">{marks}</span>/10
                </p>
            )}
        </div>
    );
}

function AssessmentSummary({ student: { assessment } }: { student: IReportStudent }) {
    return (
        <div>
            <MobileLabel>CT / assessments</MobileLabel>
            {assessment.marks === null ? (
                <p className="text-xs text-muted-foreground">No marks yet</p>
            ) : (
                <p className="text-xs tabular-nums text-muted-foreground">
                    <span className={`text-sm font-semibold ${textColor(assessment.level)}`}>
                        {assessment.marks}
                    </span>
                    /30
                </p>
            )}
        </div>
    );
}

function StatusSummary({ student }: { student: IReportStudent }) {
    const { label, className } = REPORT_STATUS[student.status];
    const low = getLowCourses(student);

    return (
        <div className="space-y-1.5 text-xs leading-5">
            <span className={`inline-flex rounded-full px-2.5 py-0.5 font-semibold ${className}`}>{label}</span>
            {low.attendance.length > 0 && (
                <p className="text-red-700">
                    Low attendance: {low.attendance.map((course) => course.courseCode).join(", ")}
                </p>
            )}
            {low.assessment.length > 0 && (
                <p className="text-red-700">
                    Weak CT: {low.assessment.map((course) => course.courseCode).join(", ")}
                </p>
            )}
            {student.lastNotifiedAt && (
                <p className="text-muted-foreground">
                    Notified {formatDistanceToNow(new Date(student.lastNotifiedAt), { addSuffix: true })}
                </p>
            )}
        </div>
    );
}
