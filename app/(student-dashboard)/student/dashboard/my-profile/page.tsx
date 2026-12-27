"use client";

import MyChangeRequests from "@/components/shared/profile/my-change-requests";
import ProfilePageState from "@/components/shared/profile/profile-page-state";
import RequestChangeButton from "@/components/shared/profile/request-change-button";
import ResultCard from "@/components/shared/profile/result-card";
import StudentProfileView from "@/components/shared/studentProfile/student-profile-view";
import { useMyProfile } from "@/hooks/profile.hook";
import { STUDENT_FIELDS } from "@/lib/profile.utils";
import type { IStudentFullProfile } from "@/types/profile.types";

export default function StudentMyProfilePage() {
    const { data: student, isPending, error, refetch } = useMyProfile<IStudentFullProfile>();

    // resultCard: a page opened with another role gets that role's profile
    if (!student?.resultCard) {
        return <ProfilePageState isPending={isPending} error={error} onRetry={refetch} />;
    }

    return (
        <StudentProfileView
            student={student}
            title="My Profile"
            actions={<RequestChangeButton profile={student} fields={STUDENT_FIELDS} />}
        >
            <MyChangeRequests />
            <ResultCard student={student} />
        </StudentProfileView>
    );
}
