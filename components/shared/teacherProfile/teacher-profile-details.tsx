import { Briefcase, MapPin, UserRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { TeacherProfile } from "./teacher-profile.types";
import {
    cleanDisciplineName,
    formatDate,
    getDesignationLabel,
    getEmploymentStatusLabel,
} from "./teacher-profile.utils";

interface Props {
    teacher: TeacherProfile;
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

export default function TeacherProfileDetails({ teacher }: Props) {
    const fullAddress = [teacher.address, teacher.upazilla, teacher.district]
        .filter(Boolean)
        .join(", ");

    return (
        <div className="grid items-start gap-6 xl:grid-cols-2">
            {/* Personal information */}
            <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="p-5 sm:p-6">
                    <SectionHeading
                        icon={<UserRound className="h-5 w-5" />}
                        title="Personal Information"
                        description="Teacher identity and personal details"
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                        <DetailItem label="Father's name" value={teacher.fatherName} />
                        <DetailItem label="Mother's name" value={teacher.motherName} />
                        <DetailItem
                            label="Date of birth"
                            value={formatDate(teacher.dateOfBirth, "long")}
                        />
                        <DetailItem
                            label="Phone verification"
                            value={teacher.user.isPhoneVerified ? "Verified" : "Not verified"}
                        />
                        <DetailItem label="District" value={teacher.district} />
                        <DetailItem label="Upazila" value={teacher.upazilla} />
                    </div>

                    <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-100 p-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
                        <p className="text-sm leading-6 text-slate-600">
                            {fullAddress || "Address not provided"}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Professional information */}
            <Card className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="p-5 sm:p-6">
                    <SectionHeading
                        icon={<Briefcase className="h-5 w-5" />}
                        title="Professional Information"
                        description="Employment and department details"
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                        <DetailItem label="Employee ID" value={teacher.employeeOId} />
                        <DetailItem
                            label="Designation"
                            value={getDesignationLabel(teacher.designation)}
                        />
                        <DetailItem
                            label="Discipline"
                            value={cleanDisciplineName(teacher.discipline?.name)}
                        />
                        <DetailItem
                            label="Discipline code"
                            value={teacher.discipline?.code}
                        />
                        <DetailItem label="School" value={teacher.school?.name} />
                        <DetailItem
                            label="Employment status"
                            value={getEmploymentStatusLabel(teacher.employmentStatus)}
                        />
                        <DetailItem
                            label="Joining date"
                            value={formatDate(teacher.joiningDate, "long")}
                        />
                        <DetailItem
                            label="Office location"
                            value={teacher.officeLocation}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}