"use client";

import { useParams } from "next/navigation";

import StudentProfileView from "@/components/shared/studentProfile/student-profile-view";
import BlockStudentButton from "@/components/shared/studentProfile/block-student-button";
import { useStudentFullProfile } from "@/hooks/profile.hook";
import OpenRequestCard from "./open-request-card";
import ProfilePageState from "./profile-page-state";
import ResultCard from "./result-card";

interface Props {
    backHref: string;
    /** Only staff can block a student */
    canBlock?: boolean;
}

/** A student as staff, teachers and the super admin see it. Route param: studentId */
export default function StudentProfilePage({ backHref, canBlock = false }: Props) {
    const { studentId } = useParams<{ studentId: string }>();
    const { data: student, isPending, error, refetch } = useStudentFullProfile(studentId);
    const back = { backHref, backLabel: "Back to students" };

    if (!student) {
        return <ProfilePageState isPending={isPending} error={error} onRetry={refetch} {...back} />;
    }

    return (
        <StudentProfileView
            student={student}
            {...back}
            actions={
                canBlock && (
                    <BlockStudentButton
                        student={{ id: student.id, name: student.user.name, status: student.status }}
                    />
                )
            }
        >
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
