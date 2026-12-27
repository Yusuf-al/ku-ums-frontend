import PeopleDirectory from "@/components/shared/profile/people-directory";

export default function Page() {
    return <PeopleDirectory kind="teacher" basePath="/super-admin/dashboard/teachers" withDisciplineFilter />;
}
