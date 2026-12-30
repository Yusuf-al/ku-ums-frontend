import StudentProfilePage from "@/components/shared/profile/student-profile-page";

export default function Page() {
    return <StudentProfilePage backHref="/staff/dashboard/students" canBlock />;
}
