"use client";

import { useParams } from "next/navigation";
import {
    Mail,
    Phone,
    Building2,
    ShieldCheck,
    CalendarDays,
    UserRound,
    KeyRound,
    BriefcaseBusiness,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { staffData } from "../../../_components/manage_staff/staff-data";
import ButtonLink from "@/components/shared/ButtonLink";
import BackButton from "@/components/shared/BackButton";
import { formatStatus } from "@/lib/formatStatus";



function getInitials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

export default function StaffProfilePage() {
    const params = useParams<{ id: string }>();

    const staff = staffData.find((item) => item.id === params.id);

    if (!staff) {
        return (
            <main className="mx-auto max-w-3xl p-6 lg:p-8">
                <Card className="gap-0 py-0">
                    <CardContent className="py-16 text-center">
                        <UserRound className="mx-auto h-10 w-10 text-slate-300" />

                        <h1 className="mt-4 text-lg font-bold text-foreground">
                            Staff member not found
                        </h1>

                        <p className="mt-2 text-sm text-muted-foreground">
                            No demo staff profile matches this ID.
                        </p>

                        <ButtonLink href="/super-admin/dashboard/manage-staff" className="mt-5">Back to staff directory
                            </ButtonLink>
                    </CardContent>
                </Card>
            </main>
        );
    }

    const statusStyle = {
        ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
        INACTIVE: "bg-muted text-muted-foreground border-border",
        SUSPENDED: "bg-red-50 text-red-700 border-red-200",
    }[staff.status];

    return (
        <main className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">
            {/* Back navigation */}
            <BackButton href="/super-admin/dashboard/manage-staff">Back to staff</BackButton>

            {/* Profile header */}
            <Card className="gap-0 py-0">
                <div className="h-2 bg-hero" />

                <CardContent className="p-5 sm:p-7">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarFallback className="bg-secondary text-lg font-bold text-primary">
                                    {getInitials(staff.name)}
                                </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0">
                                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                    {staff.name}
                                </h1>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    {staff.designation}
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                    <Badge
                                        variant="outline"
                                        className="border-[#BDEAF8] bg-secondary text-primary"
                                    >
                                        {staff.employeeId}
                                    </Badge>

                                    <Badge
                                        variant="outline"
                                        className={statusStyle}
                                    >
                                        {formatStatus(staff.status)}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            isDisabled
                        //title="Connect this action to your update-staff API"
                        >
                            Edit profile
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Main content */}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    {/* Personal information */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-secondary p-2.5 text-primary">
                                    <UserRound size={20} />
                                </div>

                                <div>
                                    <CardTitle className="text-base text-foreground">
                                        Personal Information
                                    </CardTitle>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Staff contact information
                                    </p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <InfoItem
                                icon={<Mail size={17} />}
                                label="Email Address"
                                value={staff.email}
                            />

                            <InfoItem
                                icon={<Phone size={17} />}
                                label="Phone Number"
                                value={staff.phone}
                            />

                            <InfoItem
                                icon={<UserRound size={17} />}
                                label="Employee ID"
                                value={staff.employeeId}
                            />

                            <InfoItem
                                icon={<BriefcaseBusiness size={17} />}
                                label="Designation"
                                value={staff.designation}
                            />
                        </CardContent>
                    </Card>

                    {/* Organizational assignment */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                                    <Building2 size={20} />
                                </div>

                                <div>
                                    <CardTitle className="text-base text-foreground">
                                        Organizational Assignment
                                    </CardTitle>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        University organizational placement
                                    </p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <InfoItem
                                icon={<Building2 size={17} />}
                                label="School / Office"
                                value={staff.school}
                            />

                            <InfoItem
                                icon={<BriefcaseBusiness size={17} />}
                                label="Discipline / Office"
                                value={staff.discipline}
                            />

                            <InfoItem
                                icon={<CalendarDays size={17} />}
                                label="Joining Date"
                                value={staff.joinedAt}
                            />

                            <InfoItem
                                icon={<BriefcaseBusiness size={17} />}
                                label="Employment Designation"
                                value={staff.designation}
                            />
                        </CardContent>
                    </Card>

                    {/* Authority */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <CardTitle className="text-base text-foreground">
                                        Authority Assignment
                                    </CardTitle>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Assigned administrative responsibility
                                    </p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent>
                            <div className="rounded-xl border border-border p-4">
                                <p className="text-xs text-muted-foreground">
                                    Assigned Authority
                                </p>

                                <p className="mt-2 text-sm font-semibold text-foreground">
                                    {staff.authority}
                                </p>

                                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                                    This is illustrative profile data. Actual authority
                                    assignments should come from your StaffAuthority
                                    relationship.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right side */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base text-foreground">
                                Account Information
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <InfoItem
                                icon={<UserRound size={17} />}
                                label="Account Status"
                                value={formatStatus(staff.status)}
                            />

                            <InfoItem
                                icon={<CalendarDays size={17} />}
                                label="Joined On"
                                value={staff.joinedAt}
                            />

                            <InfoItem
                                icon={<KeyRound size={17} />}
                                label="Account ID"
                                value={staff.id}
                            />

                            <div className="border-t border-border pt-4">
                                <p className="text-xs font-semibold text-foreground">
                                    Permissions
                                </p>

                                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                                    No permission records are connected to this demo
                                    profile. Connect your permission API to display
                                    actual access.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base text-foreground">
                                Administrative Actions
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-3">
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                isDisabled
                            >
                                <ShieldCheck />
                                Manage authority
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                isDisabled
                            >
                                <KeyRound />
                                Manage permissions
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                isDisabled
                            >
                                <UserRound />
                                Change account status
                            </Button>

                            <p className="text-[11px] leading-5 text-muted-foreground/70">
                                These actions are isDisabled until the corresponding
                                backend operations and authorization checks are
                                implemented.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </main>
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
            <div className="rounded-lg bg-muted p-2 text-muted-foreground">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>

                <p className="mt-1 break-words text-sm font-semibold text-foreground">
                    {value}
                </p>
            </div>
        </div>
    );
}