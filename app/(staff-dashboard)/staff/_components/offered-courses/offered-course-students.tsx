"use client";

import {
    GraduationCap,
    Mail,
    Phone,
    UsersRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useMemo, useState } from "react";
import { AssignedCourseStudent } from "@/types/student.type";



interface Props {
    students: AssignedCourseStudent[];
}

export default function OfferedCourseStudents({ students }: Props) {
    const [search, setSearch] = useState("");

    const filteredStudents = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return students;

        return students.filter(({ registration }) => {
            return (
                registration.student.studentId.toLowerCase().includes(query) ||
                registration.student.user.name.toLowerCase().includes(query) ||
                registration.student.user.email.toLowerCase().includes(query) ||
                registration.student.discipline.name.toLowerCase().includes(query)
            );
        });
    }, [students, search]);

    return (
        <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#E5F7FD] p-2.5 text-[#007FAE]">
                            <GraduationCap className="size-5" />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#17364D]">
                                Registered Students
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {students.length} students enrolled in this course
                            </p>
                        </div>
                    </div>

                    <Badge className="border-0 bg-[#E5F7FD] text-[#007FAE] hover:bg-[#E5F7FD]">
                        <UsersRound className="mr-1 size-3.5" />
                        {students.length} Students
                    </Badge>
                </div>

                <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by student ID, name, email..."
                    className="mb-4 h-10 rounded-lg"
                />

                {filteredStudents.length > 0 ? (
                    <div className="space-y-3">
                        {filteredStudents.map(({ id, registration }) => (
                            <div
                                key={id}
                                className="flex flex-col gap-3 rounded-xl border border-slate-100 p-3 transition-colors hover:border-[#00AEEF]/30 hover:bg-[#E5F7FD]/20 sm:flex-row sm:items-center"
                            >
                                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E5F7FD] font-bold text-[#007FAE]">
                                    {registration.student.user.profileImage ? (
                                        <img
                                            src={registration.student.user.profileImage}
                                            alt={registration.student.user.name}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        registration.student.user.name
                                            .split(" ")
                                            .map((part) => part[0])
                                            .slice(0, 2)
                                            .join("")
                                            .toUpperCase()
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-800">
                                        {registration.student.user.name}
                                    </p>

                                    <p className="mt-0.5 font-mono text-xs text-[#007FAE]">
                                        {registration.student.studentId}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {registration.student.discipline.name} ·{" "}
                                        {registration.student.admissionSession}
                                    </p>
                                </div>

                                <div className="space-y-1 text-xs text-slate-500 sm:min-w-48">
                                    <p className="flex items-center gap-2">
                                        <Mail className="size-3.5 shrink-0" />
                                        <span className="truncate">
                                            {registration.student.user.email}
                                        </span>
                                    </p>

                                    {registration.student.user.phone && (
                                        <p className="flex items-center gap-2">
                                            <Phone className="size-3.5 shrink-0" />
                                            {registration.student.user.phone}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                        <UsersRound className="mx-auto size-8 text-slate-300" />

                        <p className="mt-3 text-sm font-semibold text-slate-700">
                            No students found
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            {search
                                ? "Try another search term."
                                : "No students are registered in this course yet."}
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}