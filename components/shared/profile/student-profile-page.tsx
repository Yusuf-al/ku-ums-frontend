"use client";

import { useParams } from "next/navigation";

import StudentProfileView from "@/components/shared/studentProfile/student-profile-view";
import { useStudentFullProfile } from "@/hooks/profile.hook";
import OpenRequestCard from "./open-request-card";
import ProfilePageState from "./profile-page-state";
import ResultCard from "./result-card";

/** A student as staff, teachers and the super admin see it. Route param: studentId */
export default function StudentProfilePage({ backHref }: { backHref: string }) {
    const { studentId } = useParams<{ studentId: string }>();
    const { data: student, isPending, error, refetch } = useStudentFullProfile(studentId);
    const back = { backHref, backLabel: "Back to students" };

    if (!student) {
        return <ProfilePageState isPending={isPending} error={error} onRetry={refetch} {...back} />;
    }

    return (
        <StudentProfileView student={student} {...back}>
            {student.openRequest && (
                <OpenRequestCard
                    kind="student"
                    profileId={student.id}
                    name={student.user.name}
                    request={student.openRequest}
                />
            )}
            <ResultCard student={student} />
        </StudentProfileView>
    );
}
