"use client";

import { useState } from "react";
import { Building2, IdCard, Mail, PenLine, Phone, UserRound } from "lucide-react";
import { toast } from "sonner";

import BackButton from "@/components/shared/BackButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDisciplines } from "@/hooks/discipline.hooks";
import { useUpdateStaffProfile } from "@/hooks/profile.hook";
import { formatDate } from "@/lib/formateDate";
import { formatStatus } from "@/lib/formatStatus";
import {
    getApiError,
    getProfileValues,
    STAFF_ADMIN_FIELDS,
    STAFF_FIELDS,
} from "@/lib/profile.utils";
import type { IStaffFullProfile, ProfileValues } from "@/types/profile.types";
import ProfileFormDialog from "./profile-form-dialog";
import SectionCard from "./section-card";

const EMPLOYMENT_OPTIONS = ["ACTIVE", "ON_LEAVE", "RESIGNED", "TERMINATED"].map((value) => ({
    value,
    label: formatStatus(value),
}));

export function InfoGrid({ items }: { items: [label: string, value: string | null | undefined][] }) {
    return (
        <dl className="grid gap-3 sm:grid-cols-2">
            {items.map(([label, value]) => (
                <div key={label} className="min-w-0 rounded-lg bg-muted/50 p-3.5">
                    <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                    <dd className="mt-1.5 break-words text-sm font-semibold text-foreground">
                        {value || "Not provided"}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

interface Props {
    staff: IStaffFullProfile;
    /** The super admin also sets job title, employment status and discipline */
    asAdmin?: boolean;
    backHref?: string;
}

/** Used by the staff member and by the super admin. Both can edit directly. */
export default function StaffProfileView({ staff, asAdmin = false, backHref }: Props) {
    const [isEditing, setIsEditing] = useState(false);
    const { mutateAsync: updateStaff, isPending } = useUpdateStaffProfile(staff.id);
    const { data: disciplines } = useDisciplines();

    const { user } = staff;
    const fields = asAdmin ? STAFF_ADMIN_FIELDS : STAFF_FIELDS;
    const disciplineList: { id: string; name: string }[] = Array.isArray(disciplines?.data)
        ? disciplines.data
        : [];
    const disciplineOptions = (disciplineList.length ? disciplineList : [staff.discipline]).map(
        ({ id, name }) => ({ value: id, label: name }),
    );

    const handleSave = async (changes: ProfileValues) => {
        try {
            await updateStaff(changes);
            toast.success("Profile updated.");
            setIsEditing(false);
        } catch (error) {
            toast.error(getApiError(error));
        }
    };

    return (
        <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            {backHref && <BackButton href={backHref}>Back to staff</BackButton>}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        {asAdmin ? "Staff Profile" : "My Profile"}
                    </h1>
                    <p className="text-sm text-muted-foreground">Staff details and discipline assignment</p>
                </div>
                <Button onClick={() => setIsEditing(true)}>
                    <PenLine />
                    Edit profile
                </Button>
            </div>

            <Card className="gap-0 py-0">
                <div className="h-2 bg-hero" />
                <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
                    <Avatar className="size-20">
                        <AvatarImage src={user.profileImage ?? undefined} alt="" />
                        <AvatarFallback className="bg-secondary text-primary">
                            <UserRound className="size-9" />
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <h2 className="text-xl font-bold text-foreground">{user.name}</h2>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {staff.jobTitle}, {staff.discipline.name}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <Badge>ID {staff.employeeNumber}</Badge>
                            <Badge variant={staff.employmentStatus === "ACTIVE" ? "default" : "secondary"}>
                                {formatStatus(staff.employmentStatus)}
                            </Badge>
                            {user.status !== "ACTIVE" && (
                                <Badge variant="destructive">Account {formatStatus(user.status).toLowerCase()}</Badge>
                            )}
                        </div>
                    </div>
                    <div className="space-y-2 text-sm sm:ml-auto">
                        <p className="flex items-center gap-2">
                            <Mail className="size-4 text-muted-foreground" />
                            <span className="min-w-0 break-all">{user.email}</span>
                            {!user.isEmailVerified && <Badge variant="secondary">Not verified</Badge>}
                        </p>
                        <p className="flex items-center gap-2">
                            <Phone className="size-4 text-muted-foreground" />
                            {user.phone || "Not provided"}
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="grid items-start gap-6 xl:grid-cols-2">
                <SectionCard icon={IdCard} title="Personal Information">
                    <InfoGrid
                        items={[
                            ["Father's name", staff.fatherName],
                            ["Mother's name", staff.motherName],
                            ["Date of birth", formatDate(staff.dateOfBirth)],
                            ["District", staff.district],
                            ["Upazila", staff.upazilla],
                            ["Address", staff.address],
                        ]}
                    />
                </SectionCard>

                <SectionCard
                    icon={Building2}
                    title="Discipline Assignment"
                    description={asAdmin ? undefined : "Only the super admin can change these details"}
                >
                    <InfoGrid
                        items={[
                            ["Discipline", staff.discipline.name],
                            ["Discipline code", staff.discipline.code],
                            ["School", staff.school.name],
                            ["Job title", staff.jobTitle],
                            ["Employment status", formatStatus(staff.employmentStatus)],
                            ["Joining date", staff.joiningDate && formatDate(staff.joiningDate)],
                        ]}
                    />
                </SectionCard>
            </div>

            {isEditing && (
                <ProfileFormDialog
                    title={asAdmin ? `Edit ${user.name}'s profile` : "Edit my profile"}
                    description={
                        asAdmin
                            ? "Moving someone to another discipline also changes whose students and teachers they can open."
                            : "Changes are saved right away."
                    }
                    submitText="Save changes"
                    fields={fields}
                    current={getProfileValues(staff, fields)}
                    options={{ employmentStatus: EMPLOYMENT_OPTIONS, disciplineId: disciplineOptions }}
                    isPending={isPending}
                    onSubmit={handleSave}
                    onClose={() => setIsEditing(false)}
                />
            )}
        </main>
    );
}
