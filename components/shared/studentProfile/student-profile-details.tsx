import {
    BookOpen,
    CalendarDays,
    MapPin,
    UserRound,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { StudentProfile } from "./student-profile.types";

interface Props {
    student: StudentProfile;
}

function formatDate(date: string) {
    const parsed = new Date(date);

    if (!date || Number.isNaN(parsed.getTime())) {
        return "Not provided";
    }

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(parsed);
}

function DetailItem({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) {
    return (
        <div className="min-w-0 rounded-lg bg-slate-50 p-3.5">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1.5 break-words text-sm font-semibold text-slate-800">
                {value === null || value === undefined || value === ""
                    ? "Not provided"
                    : value}
            </p>
        </div>
    );
}

function SectionHeading({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
}) {
    return (
        <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                {icon}
            </div>
            <div>
                <h2 className="font-bold text-slate-900">{title}</h2>
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            </div>
        </div>
    );
}

export default function StudentProfileDetails({ student }: Props) {
    return (
        <div className="grid items-start gap-6 xl:grid-cols-2">
            {/* Personal information */}
            <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="p-5 sm:p-6">
                    <SectionHeading
                        icon={<UserRound className="h-5 w-5" />}
                        title="Personal Information"
                        description="Student identity and personal details"
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                        <DetailItem
                            label="Father's name"
                            value={student.fatherName}
                        />
                        <DetailItem
                            label="Mother's name"
                            value={student.motherName}
                        />
                        <DetailItem
                            label="Date of birth"
                            value={formatDate(student.dateOfBirth)}
                        />
                        <DetailItem
                            label="District"
                            value={student.district}
                        />
                        <DetailItem
                            label="Upazila"
                            value={student.upazilla}
                        />
                        <DetailItem
                            label="Address"
                            value={student.address}
                        />
                    </div>

                    <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-100 p-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
                        <p className="text-sm leading-6 text-slate-600">
                            {[student.address, student.upazilla, student.district]
                                .filter(Boolean)
                                .join(", ") || "Address not provided"}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Academic information */}
            <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="p-5 sm:p-6">
                    <SectionHeading
                        icon={<BookOpen className="h-5 w-5" />}
                        title="Academic Background"
                        description="Previous academic qualifications"
                    />

                    <div className="mb-5 grid gap-3 sm:grid-cols-2">
                        <DetailItem
                            label="Student UID"
                            value={student.studentId}
                        />
                        <DetailItem
                            label="Admission session"
                            value={student.admissionSession}
                        />
                        <DetailItem
                            label="Discipline"
                            value={student.discipline.name}
                        />
                        <DetailItem
                            label="Admission date"
                            value={formatDate(student.admissionDate)}
                        />
                    </div>

                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-slate-800">
                            Previous examination results
                        </h3>
                        <span className="text-xs text-slate-500">
                            {student.pastAcademicProfile.length} records
                        </span>
                    </div>

                    {student.pastAcademicProfile.length > 0 ? (
                        <div className="space-y-3">
                            {student.pastAcademicProfile.map((record, index) => (
                                <div
                                    key={`${record.examName}-${record.passingYear}-${index}`}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition-colors hover:border-cyan-200 hover:bg-cyan-50/30"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="rounded-lg bg-cyan-50 p-2.5 text-cyan-700">
                                            <BookOpen className="h-4 w-4" />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-800">
                                                {record.examName}
                                            </p>
                                            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                                <CalendarDays className="h-3.5 w-3.5" />
                                                Passing year: {record.passingYear}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="shrink-0 text-right">
                                        <p className="text-xs text-slate-500">GPA</p>
                                        <p className="mt-1 text-lg font-bold text-cyan-800">
                                            {Number(record.gpa).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">
                            No previous academic records available.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}