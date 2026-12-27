"use client";

import { useParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import BackButton from "@/components/shared/BackButton";
import { StudentProfile } from "@/components/shared/studentProfile/student-profile.types";
import StudentProfileView from "@/components/shared/studentProfile/student-profile-view";
import { useStudentProfileById } from "@/hooks/use-student";

export default function StudentProfilePage() {
    const { userId } = useParams<{ userId: string }>();
    const { data, isPending, isError, error, refetch } = useStudentProfileById(userId);

    if (isPending) {
        return (
            <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
                <div className="h-56 animate-pulse rounded-xl border bg-card" />
                <div className="h-80 animate-pulse rounded-xl border bg-card" />
            </main>
        );
    }

    const student = data?.data as StudentProfile | undefined;

    if (isError || !student?.id) {
        return (
            <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <BackButton href="/staff/dashboard/students">Back to students</BackButton>
                <div className="rounded-xl border bg-card px-6 py-16 text-center">
                    <h1 className="font-semibold">This student profile could not be loaded</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {error?.message ?? "The student was not found."}
                    </p>
                    <Button variant="outline" className="mt-4" onClick={() => refetch()}>
                        Try again
                    </Button>
                </div>
            </main>
        );
    }

    return (
        <StudentProfileView
            student={student}
            backHref="/staff/dashboard/students"
            backLabel="Back to students"
        />
    );
}
