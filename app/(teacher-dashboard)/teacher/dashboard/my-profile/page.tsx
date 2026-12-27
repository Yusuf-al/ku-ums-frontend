"use client";

import AssignedCourses from "@/components/shared/profile/assigned-courses";
import MyChangeRequests from "@/components/shared/profile/my-change-requests";
import ProfilePageState from "@/components/shared/profile/profile-page-state";
import RequestChangeButton from "@/components/shared/profile/request-change-button";
import TeacherProfileView from "@/components/shared/teacherProfile/teacher-profile-view";
import { useMyProfile } from "@/hooks/profile.hook";
import { TEACHER_FIELDS } from "@/lib/profile.utils";
import type { ITeacherFullProfile } from "@/types/profile.types";

export default function TeacherMyProfilePage() {
    const { data: teacher, isPending, error, refetch } = useMyProfile<ITeacherFullProfile>();

    // assignedCourses: a page opened with another role gets that role's profile
    if (!teacher?.assignedCourses) {
        return <ProfilePageState isPending={isPending} error={error} onRetry={refetch} />;
    }

    return (
        <TeacherProfileView
            teacher={teacher}
            title="My Profile"
            actions={<RequestChangeButton profile={teacher} fields={TEACHER_FIELDS} />}
        >
            <MyChangeRequests />
            <AssignedCourses courses={teacher.assignedCourses} />
        </TeacherProfileView>
    );
}
