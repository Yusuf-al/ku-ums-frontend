"use client";

import { useParams } from "next/navigation";

import TeacherProfileView from "@/components/shared/teacherProfile/teacher-profile-view";
import { useTeacherFullProfile } from "@/hooks/profile.hook";
import AssignedCourses from "./assigned-courses";
import OpenRequestCard from "./open-request-card";
import ProfilePageState from "./profile-page-state";

/** A teacher as staff, colleagues and the super admin see it. Route param: teacherId */
export default function TeacherProfilePage({
    backHref,
    canReview = false,
}: {
    backHref: string;
    /** Staff pages only: a teacher also gets the open request on their own profile */
    canReview?: boolean;
}) {
    const { teacherId } = useParams<{ teacherId: string }>();
    const { data: teacher, isPending, error, refetch } = useTeacherFullProfile(teacherId);
    const back = { backHref, backLabel: "Back to teachers" };

    if (!teacher) {
        return <ProfilePageState isPending={isPending} error={error} onRetry={refetch} {...back} />;
    }

    return (
        <TeacherProfileView teacher={teacher} {...back}>
            {canReview && teacher.openRequest && (
                <OpenRequestCard
                    kind="teacher"
                    profileId={teacher.id}
                    name={teacher.user.name}
                    request={teacher.openRequest}
                />
            )}
            <AssignedCourses courses={teacher.assignedCourses} />
        </TeacherProfileView>
    );
}
