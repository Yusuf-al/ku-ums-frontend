"use client";

import { useState } from "react";
import { Award, CheckCircle2, ClipboardList, Pencil, Percent, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import type { CourseAssessmentData } from "@/types/ca.types";



import UpdateAssessmentDialog from "./update-assessment-dialog";
import { DEFAULT_STATUS_STYLE, formatStatus, getAssessmentTypeLabel, STATUS_STYLES, toNumber } from "@/lib/assesment.utils";
import AssessmentHero from "./assesment-hero";

interface Props {
    data: CourseAssessmentData;
}

export default function AssessmentInfoCard({ data }: Props) {
    const [editOpen, setEditOpen] = useState(false);

    const { assessment, offeredCourse, students } = data;

    const statusStyle =
        STATUS_STYLES[assessment.status?.toUpperCase()] ?? DEFAULT_STATUS_STYLE;

    const marksEntered = students.filter(
        (student) => student.marksObtained !== null
    ).length;

    return (
        <>
            {/* <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
                <div className="bg-gradient-to-r from-cyan-700 via-cyan-600 to-teal-500 px-5 py-6 text-white sm:px-8 sm:py-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                            <p className="font-mono text-sm font-semibold tracking-wide text-cyan-100">
                                {offeredCourse.course.courseCode} · {offeredCourse.course.title}
                            </p>

                            <h2 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl">
                                {assessment.name}
                            </h2>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <Badge
                                    variant="outline"
                                    className={`rounded-full bg-white ${statusStyle.badge}`}
                                >
                                    <span
                                        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                                    />
                                    {formatStatus(assessment.status)}
                                </Badge>

                                <Badge
                                    variant="outline"
                                    className="rounded-full border-white/40 bg-white/15 text-white"
                                >
                                    {assessment.isRequired ? "Required" : "Optional"}
                                </Badge>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setEditOpen(true)}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/25"
                        >
                            <Pencil className="size-4" />
                            Update assessment
                        </button>
                    </div>
                </div>

                <CardContent className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-5">
                    <InfoItem
                        icon={<ClipboardList className="h-4 w-4" />}
                        label="Type"
                        value={getAssessmentTypeLabel(assessment.type)}
                    />
                    <InfoItem
                        icon={<Award className="h-4 w-4" />}
                        label="Max marks"
                        value={String(toNumber(assessment.maxMarks))}
                    />
                    <InfoItem
                        icon={<Percent className="h-4 w-4" />}
                        label="Weight"
                        value={`${toNumber(assessment.weightPercentage)}%`}
                    />
                    <InfoItem
                        icon={<Users className="h-4 w-4" />}
                        label="Students"
                        value={String(students.length)}
                    />
                    <InfoItem
                        icon={<CheckCircle2 className="h-4 w-4" />}
                        label="Marks entered"
                        value={`${marksEntered} / ${students.length}`}
                    />
                </CardContent>
            </Card> */}

            <AssessmentHero
                courseCode={offeredCourse.course.courseCode}
                courseTitle={offeredCourse.course.title}
                name={assessment.name}
                statusLabel={formatStatus(assessment.status)}
                statusStyle={statusStyle}
                isRequired={assessment.isRequired}
                typeLabel={getAssessmentTypeLabel(assessment.type)}
                maxMarks={toNumber(assessment.maxMarks)}
                weight={toNumber(assessment.weightPercentage)}
                studentCount={students.length}
                marksEntered={marksEntered}
                onEdit={() => setEditOpen(true)}
            />


            <UpdateAssessmentDialog
                open={editOpen}
                onOpenChange={setEditOpen}
                assessment={assessment}
            />
        </>
    );
}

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
            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">{icon}</div>

            <div className="min-w-0">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value}
                </p>
            </div>
        </div>
    );
}