import { notFound } from "next/navigation";

import { getStudentProfileApi } from "@/api/student.api";
import StudentProfileView from "@/components/shared/studentProfile/student-profile-view";
import { StudentProfile } from "@/components/shared/studentProfile/student-profile.types";


interface PageProps {
    params: Promise<{
        userId: string;
    }>;
}

export default async function StudentProfilePage({
    params,
}: PageProps) {
    const { userId } = await params;

    if (!userId) {
        notFound();
    }

    try {
        const response = await getStudentProfileApi(userId);

        const student = response.data as StudentProfile;

        if (!student?.id) {
            notFound();
        }

        return (
            <StudentProfileView
                student={student}
                backHref="/staff/dashboard/students"
                backLabel="Back to students"
            />
        );
    } catch (error) {
        console.error("Failed to load student profile:", error);

        throw error;
    }
}