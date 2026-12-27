"use client";

import { useParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import BackButton from "@/components/shared/BackButton";
import { TeacherProfile } from "@/components/shared/teacherProfile/teacher-profile.types";
import TeacherProfileView from "@/components/shared/teacherProfile/teacher-profile-view";
import { useTeacherProfileById } from "@/hooks/teacher.hook";

export default function TeacherProfilePage() {
    const { teacherId } = useParams<{ teacherId: string }>();
    const { data, isPending, isError, error, refetch } = useTeacherProfileById(teacherId);

    if (isPending) {
        return (
            <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
                <div className="h-56 animate-pulse rounded-xl border bg-card" />
                <div className="h-80 animate-pulse rounded-xl border bg-card" />
            </main>
        );
    }

    const teacher = data?.data as TeacherProfile | undefined;

    if (isError || !teacher?.id) {
        return (
            <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <BackButton href="/staff/dashboard/teachers">Back to teachers</BackButton>
                <div className="rounded-xl border bg-card px-6 py-16 text-center">
                    <h1 className="font-semibold">This teacher profile could not be loaded</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {error?.message ?? "The teacher was not found."}
                    </p>
                    <Button variant="outline" className="mt-4" onClick={() => refetch()}>
                        Try again
                    </Button>
                </div>
            </main>
        );
    }

    return (
        <TeacherProfileView
            teacher={teacher}
            backHref="/staff/dashboard/teachers"
            backLabel="Back to teachers"
        />
    );
}
