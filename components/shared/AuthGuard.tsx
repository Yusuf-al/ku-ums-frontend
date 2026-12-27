
"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth.context";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { useUserProfile } from "@/hooks/user.hook";
import { toast } from "sonner";
import { LoadingScreen } from "@/app/(public)/login/_components/loadingScreen";


const CHANGE_PASSWORD_PATH = "/change-password";
const VERIFY_EMAIL_PATH = "/verify-email";

function AuthGuard({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();

    const { user, isPending, isError } = useAuth();

    const {
        data,
        isPending: isProfilePending,
        isError: isProfileError,
    } = useUserProfile();

    const userData = data?.data;

    const mustChangePassword = userData?.isFirstPasswordChanged === false;
    // Email step only matters AFTER the password has been changed
    const mustVerifyEmail =
        !mustChangePassword && userData?.isEmailVerified === false;

    // 1) Not authenticated -> login
    useEffect(() => {
        if (!isPending && (isError || !user)) {
            router.replace("/login");
        }
    }, [isPending, isError, user, router]);

    // 2) Onboarding steps, strictly in order: password -> email
    useEffect(() => {
        if (isPending || !user || isProfilePending || isProfileError || !userData) {
            return;
        }

        if (mustChangePassword) {
            if (pathname !== CHANGE_PASSWORD_PATH) {
                toast.warning(
                    "Your initial password has not been changed. Please change it to access your account."
                );
                router.replace(CHANGE_PASSWORD_PATH);
            }
            return; // stop here: never reach the email step
        }

        if (mustVerifyEmail && pathname !== VERIFY_EMAIL_PATH) {
            toast.warning(
                "Your email is not verified. Please verify it to access your account."
            );
            router.replace(VERIFY_EMAIL_PATH);
        }
    }, [
        isPending,
        user,
        isProfilePending,
        isProfileError,
        userData,
        mustChangePassword,
        mustVerifyEmail,
        pathname,
        router,
    ]);

    // Authentication loading
    if (isPending) {
        return (
            <LoadingScreen message="Please wait while we securely verify your account." />
        );
    }

    // Unauthenticated user
    if (isError || !user) {
        return (
            <LoadingScreen message="Your session may have expired. Redirecting you to the login page." />
        );
    }

    // Profile loading
    if (isProfilePending) {
        return <LoadingScreen message="Loading your account information..." />;
    }

    // Profile fetching error
    if (isProfileError || !userData) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center px-4">
                <div className="max-w-sm text-center">
                    <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-highlight" />

                    <h2 className="text-lg font-semibold text-foreground">
                        Unable to Verify Account
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                        We couldn't retrieve your account information. Please try again.
                    </p>
                </div>
            </div>
        );
    }

    // Step 1: force password change (blocks everything, including /verify-email)
    if (mustChangePassword) {
        if (pathname === CHANGE_PASSWORD_PATH) return <>{children}</>;

        return (
            <LoadingScreen message="Redirecting you to change your initial password..." />
        );
    }

    // Step 2: force email verification (previously children rendered here by mistake)
    if (mustVerifyEmail) {
        if (pathname === VERIFY_EMAIL_PATH) return <>{children}</>;

        return (
            <LoadingScreen message="Redirecting you to verify your email..." />
        );
    }

    return <>{children}</>;
}

export default AuthGuard;
