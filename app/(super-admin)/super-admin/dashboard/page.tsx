import AuthGuard from "@/components/shared/AuthGuard";
import { SuperAdminDashboardHome } from "../_components/superadmin-dashboard-home";
import RoleGuard from "@/components/shared/RoleGuard";


export default function SuperAdminDashboardPage() {
    return <AuthGuard>
        <RoleGuard roles={['SUPER_ADMIN']}>
            <SuperAdminDashboardHome />;
        </RoleGuard>
    </AuthGuard>

}