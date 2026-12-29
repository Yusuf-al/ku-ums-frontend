"use client";

import StudentReportPage from "@/app/(staff-dashboard)/staff/_components/student-report/student-report-page";
import { useUserProfile } from "@/hooks/user.hook";
import type { ICurrentUser } from "@/types/user.types";

/** Discipline heads only: the backend refuses every other teacher */
export default function Page() {
    const { data } = useUserProfile();
    const user = data?.data as ICurrentUser | undefined;

    // Teachers can open the students of their own discipline, and a head can be
    // appointed to another one
    const canOpenProfiles =
        !!user?.headOfDiscipline && user.headOfDiscipline.id === user.teacher?.disciplineId;

    return <StudentReportPage studentsHref={canOpenProfiles ? "/teacher/dashboard/students" : null} />;
}
