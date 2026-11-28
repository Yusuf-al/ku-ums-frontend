
"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    AlertTriangle,
    ArrowLeft,
    Loader2,
    LockKeyhole,
    ShieldCheck,
    ShieldX,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUserProfile } from "@/hooks/user.hook";
import { IUser, UserRole } from "@/types/user.types";

interface RoleGuardProps {
    children: ReactNode;
    roles: UserRole[];
}

export default function RoleGuard({
    children,
    roles,
}: RoleGuardProps) {
    const router = useRouter();
    const pathname = usePathname();

    const {
        data,
        isPending,
        isError,
        error,
        refetch,
    } = useUserProfile();

    const user = data?.data as IUser | undefined;

    const isAuthenticated = !!user;
    const isAuthorized =
        isAuthenticated && roles.includes(user.role as UserRole);

    // Redirect unauthenticated users to login.
    useEffect(() => {
        if (!isPending && (isError || !isAuthenticated)) {
            if (pathname !== "/login") {
                router.replace("/login");
            }
        }
    }, [isPending, isError, isAuthenticated, pathname, router]);

    // Loading state
    if (isPending) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center bg-slate-50 px-4">
                <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-[#E5F7FD]">
                    <div className="absolute inset-0 animate-ping rounded-2xl bg-[#00AEEF]/10" />

                    <ShieldCheck className="relative size-9 text-[#00AEEF]" />
                </div>

                <div className="mt-5 flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin text-[#00AEEF]" />

                    <p className="text-sm font-semibold text-[#17364D]">
                        Verifying your access...
                    </p>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                    Please wait while we securely verify your account.
                </p>
            </div>
        );
    }

    // Authentication error / unauthenticated state
    if (isError || !isAuthenticated) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center bg-slate-50 px-4 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-[#FFF0E2]">
                    <LockKeyhole className="size-8 text-[#F58220]" />
                </div>

                <h2 className="mt-5 text-lg font-bold text-[#17364D]">
                    Authentication Required
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Your session could not be verified. Please sign in again
                    to continue.
                </p>

                <div className="mt-5 flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin text-[#00AEEF]" />

                    <span className="text-xs font-medium text-slate-500">
                        Redirecting to login...
                    </span>
                </div>
            </div>
        );
    }

    // Unauthorized role
    if (!isAuthorized) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-10">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-9">
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50">
                        <ShieldX className="size-9 text-red-500" />
                    </div>

                    <div className="mt-5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E2] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C66A13]">
                            <AlertTriangle className="size-3.5" />
                            Access Restricted
                        </span>

                        <h2 className="mt-4 text-xl font-bold text-[#17364D]">
                            Access Denied
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Your account does not have permission to access
                            this page. Please contact the university
                            administration if you believe this is a mistake.
                        </p>
                    </div>

                    <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Your account role
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#17364D]">
                            {user.role.replaceAll("_", " ")}
                        </p>
                    </div>

                    <Button
                        onClick={() => router.back()}
                        className="mt-6 w-full bg-[#00AEEF] font-semibold text-white hover:bg-[#0098D1]"
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
