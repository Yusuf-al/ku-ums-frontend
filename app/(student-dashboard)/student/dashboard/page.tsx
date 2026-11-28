
import AuthGuard from "@/components/shared/AuthGuard";
import { StudentDashboardHome } from "../_components/student-dashboard-home";
import RoleGuard from "@/components/shared/RoleGuard";



export default function StudentDashboardPage() {

    return <AuthGuard>
        <RoleGuard roles={["STUDENT"]}>
            <StudentDashboardHome />
        </RoleGuard>
    </AuthGuard>
}
