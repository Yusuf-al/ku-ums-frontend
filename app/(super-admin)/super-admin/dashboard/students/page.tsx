import PeopleDirectory from "@/components/shared/profile/people-directory";

export default function Page() {
    return <PeopleDirectory kind="student" basePath="/super-admin/dashboard/students" withDisciplineFilter />;
}
