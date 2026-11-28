"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
    ArrowLeft,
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
                <Card className="rounded-2xl border-slate-200 shadow-sm">
                    <CardContent className="py-16 text-center">
                        <UserRound className="mx-auto h-10 w-10 text-slate-300" />

                        <h1 className="mt-4 text-lg font-bold text-[#17364D]">
                            Staff member not found
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            No demo staff profile matches this ID.
                        </p>

                        <Button className="mt-5 rounded-xl">
                            <Link href="/superadmin/dashboard/manage-staff">
                                Back to Staff Directory
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </main>
        );
    }

    const statusStyle = {
        ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
        INACTIVE: "bg-slate-100 text-slate-600 border-slate-200",
        SUSPENDED: "bg-red-50 text-red-700 border-red-200",
    }[staff.status];

    return (
        <main className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">
            {/* Back navigation */}
            <Link
                href="/superadmin/dashboard/manage-staff"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#007FAE]"
            >
                <ArrowLeft size={16} />
                Back to Staff
            </Link>

            {/* Profile header */}
            <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-sm">
                <div className="h-2 bg-gradient-to-r from-[#006D9E] via-[#00AEEF] to-[#32B9E9]" />

                <CardContent className="p-5 sm:p-7">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarFallback className="bg-[#E5F7FD] text-lg font-bold text-[#007FAE]">
                                    {getInitials(staff.name)}
                                </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0">
                                <h1 className="text-xl font-bold text-[#123B59] sm:text-2xl">
                                    {staff.name}
                                </h1>

                                <p className="mt-1 text-sm text-slate-500">
                                    {staff.designation}
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                    <Badge
                                        variant="outline"
                                        className="border-[#BDEAF8] bg-[#F2FAFD] text-[#007FAE]"
                                    >
                                        {staff.employeeId}
                                    </Badge>

                                    <Badge
                                        variant="outline"
                                        className={statusStyle}
                                    >
                                        {staff.status}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            className="rounded-xl"
                            isDisabled
                        //title="Connect this action to your update-staff API"
                        >
                            Edit Profile
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Main content */}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
                <div className="space-y-6 xl:col-span-2">
                    {/* Personal information */}
                    <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[#E5F7FD] p-2.5 text-[#007FAE]">
                                    <UserRound size={20} />
                                </div>

                                <div>
                                    <CardTitle className="text-base text-[#17364D]">
                                        Personal Information
                                    </CardTitle>

                                    <p className="mt-1 text-xs text-slate-500">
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
                    <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[#E4F7EF] p-2.5 text-emerald-700">
                                    <Building2 size={20} />
                                </div>

                                <div>
                                    <CardTitle className="text-base text-[#17364D]">
                                        Organizational Assignment
                                    </CardTitle>

                                    <p className="mt-1 text-xs text-slate-500">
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
                    <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[#F0EDFF] p-2.5 text-[#7C6CE0]">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <CardTitle className="text-base text-[#17364D]">
                                        Authority Assignment
                                    </CardTitle>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Assigned administrative responsibility
                                    </p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent>
                            <div className="rounded-xl border border-slate-100 p-4">
                                <p className="text-xs text-slate-500">
                                    Assigned Authority
                                </p>

                                <p className="mt-2 text-sm font-semibold text-[#17364D]">
                                    {staff.authority}
                                </p>

                                <p className="mt-2 text-xs leading-5 text-slate-500">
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
                    <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base text-[#17364D]">
                                Account Information
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <InfoItem
                                icon={<UserRound size={17} />}
                                label="Account Status"
                                value={staff.status}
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

                            <div className="border-t border-slate-100 pt-4">
                                <p className="text-xs font-semibold text-[#17364D]">
                                    Permissions
                                </p>

                                <p className="mt-2 text-xs leading-5 text-slate-500">
                                    No permission records are connected to this demo
                                    profile. Connect your permission API to display
                                    actual access.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base text-[#17364D]">
                                Administrative Actions
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-3">
                            <Button
                                variant="outline"
                                className="w-full justify-start rounded-xl"
                                isDisabled
                            >
                                <ShieldCheck size={16} className="mr-2" />
                                Manage Authority
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full justify-start rounded-xl"
                                isDisabled
                            >
                                <KeyRound size={16} className="mr-2" />
                                Manage Permissions
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full justify-start rounded-xl"
                                isDisabled
                            >
                                <UserRound size={16} className="mr-2" />
                                Change Account Status
                            </Button>

                            <p className="text-[11px] leading-5 text-slate-400">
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
            <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-slate-500">{label}</p>

                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value}
                </p>
            </div>
        </div>
    );
}