"use client";

import { CheckCircle2, FileText, Pencil, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDisciplines } from "@/hooks/discipline.hooks";
import type { IStudentProfileInput } from "@/types/student.type";
import { UserDraft } from "@/lib/storage";


interface FinalReviewStepProps {
    user: UserDraft | null;
    profile: IStudentProfileInput | null;
    onEditUser: () => void;
    onEditProfile: () => void;
}

function ReviewItem({ label, value }: { label: string; value?: string | number }) {
    return (
        <div className="min-w-0 py-2">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-1 break-words text-sm font-medium text-slate-900">
                {value === undefined || value === "" ? "Not provided" : value}
            </p>
        </div>
    );
}

function ReviewSection({
    title,
    icon,
    onEdit,
    editLabel,
    children,
}: {
    title: string;
    icon: React.ReactNode;
    onEdit: () => void;
    editLabel: string;
    children: React.ReactNode;
}) {
    return (
        <section className="overflow-hidden rounded-xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                    {icon}
                    <h3 className="font-semibold text-slate-900">{title}</h3>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={onEdit} className="gap-2">
                    <Pencil className="h-3.5 w-3.5" />
                    {editLabel}
                </Button>
            </div>
            <div className="grid gap-x-6 px-4 py-3 sm:grid-cols-2">{children}</div>
        </section>
    );
}

export default function FinalReviewStep({
    user,
    profile,
    onEditUser,
    onEditProfile,
}: FinalReviewStepProps) {
    const { data: disciplineQuery } = useDisciplines();
    const disciplines = (disciplineQuery.data ?? []) as { id: string; name: string }[];

    if (!user || !profile) {
        return (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Saved data was not found. Please go back and complete the previous steps.
            </div>
        );
    }

    const disciplineName =
        disciplines.find((d) => String(d.id) === String(profile.discipline))?.name ??
        profile.discipline;

    const [ssc, hsc] = profile.pastAcademicProfile;

    return (
        <div className="space-y-6">
            <div>
                <div className="mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    <h2 className="text-xl font-semibold text-slate-900">
                        Review Student Information
                    </h2>
                </div>
                <p className="text-sm text-muted-foreground">
                    Verify the details below before creating the student account.
                </p>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-cyan-800">
                    {user.profileImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={user.profileImage} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                        <UserRound className="h-7 w-7" />
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-slate-900">{user.name}</h3>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                </div>
            </div>

            <ReviewSection
                title="User Account"
                icon={<UserRound className="h-4 w-4 text-cyan-700" />}
                onEdit={onEditUser}
                editLabel="Edit account"
            >
                <ReviewItem label="Full Name" value={user.name} />
                <ReviewItem label="Email" value={user.email} />
                <ReviewItem label="Phone" value={user.phone} />
                <ReviewItem label="Role" value={user.role} />
                <ReviewItem
                    label="Password"
                    value={user.password ? "•••••••• (provided)" : "Not provided"}
                />
            </ReviewSection>

            <ReviewSection
                title="Student Profile"
                icon={<FileText className="h-4 w-4 text-cyan-700" />}
                onEdit={onEditProfile}
                editLabel="Edit student profile"
            >
                <ReviewItem label="Admission Session" value={profile.admissionSession} />
                <ReviewItem label="Discipline" value={disciplineName} />
                <ReviewItem label="Date of Birth" value={profile.dateOfBirth} />
                <ReviewItem label="Admission Date" value={profile.admissionDate} />
                <ReviewItem label="Father's Name" value={profile.fatherName} />
                <ReviewItem label="Mother's Name" value={profile.motherName} />
                <ReviewItem label="District" value={profile.district} />
                <ReviewItem label="Upazila" value={profile.upazilla} />
                <ReviewItem label="Full Address" value={profile.address} />
            </ReviewSection>

            <ReviewSection
                title="Previous Academic Records"
                icon={<FileText className="h-4 w-4 text-cyan-700" />}
                onEdit={onEditProfile}
                editLabel="Edit student profile"
            >
                <ReviewItem label="SSC Passing Year" value={ssc?.passingYear} />
                <ReviewItem label="SSC GPA" value={ssc?.gpa} />
                <ReviewItem label="SSC Board" value={ssc?.board!} />
                <ReviewItem label="HSC Passing Year" value={hsc?.passingYear} />
                <ReviewItem label="HSC GPA" value={hsc?.gpa} />
                <ReviewItem label="HSC Board" value={hsc?.board!} />
            </ReviewSection>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Please verify the email carefully. It must not already belong to another user.
            </div>
        </div>
    );
}