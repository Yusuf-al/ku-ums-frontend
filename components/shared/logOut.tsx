"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useLogout } from "@/hooks/auth.hooks";
import { Button } from "@/components/ui/button";
import { TEXT_SIZE_KEY } from "@/lib/textSize";
import ConfirmSubmitDialog from "./ConfirmSubmitDialog";
import { createPortal } from "react-dom";

interface LogoutButtonProps {
    variant?: "default" | "outline" | "ghost" | "destructive" | "danger";
    size?: "default" | "sm" | "lg" | "icon";
    className?: string;
    showIcon?: boolean;
    label?: string;
    redirectTo?: string;
}

/**
 * Expires every cookie that JavaScript can see (non-HttpOnly), trying the
 * current path, each parent path, and each parent domain, because a cookie
 * can only be removed with the same path/domain it was set with.
 *
 * HttpOnly cookies (e.g. accessToken / refreshToken) are invisible to JS and
 * MUST be cleared by the backend via Set-Cookie on the logout response.
 */
function clearClientCookies() {
    if (typeof document === "undefined") return;

    const cookies = document.cookie ? document.cookie.split(";") : [];
    const hostParts = window.location.hostname.split(".");
    const pathParts = window.location.pathname.split("/").filter(Boolean);

    const paths = ["/"];
    pathParts.reduce((acc, part) => {
        const next = `${acc}/${part}`;
        paths.push(next);
        return next;
    }, "");

    const domains: (string | undefined)[] = [undefined, window.location.hostname];
    for (let i = 1; i < hostParts.length - 1; i++) {
        domains.push(`.${hostParts.slice(i).join(".")}`);
    }

    const expired = "expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0";

    for (const cookie of cookies) {
        const name = cookie.split("=")[0]?.trim();
        if (!name) continue;

        for (const path of paths) {
            for (const domain of domains) {
                document.cookie = `${name}=; ${expired}; path=${path}${domain ? `; domain=${domain}` : ""
                    }`;
            }
        }
    }
}

/** Appearance settings belong to the device, so they stay after a logout */
const KEPT_KEYS = ["theme", TEXT_SIZE_KEY];

/** Removes everything else the app may have stored in the browser. */
function clearClientStorage() {
    try {
        const kept = KEPT_KEYS.map((key) => [key, window.localStorage.getItem(key)] as const);
        window.localStorage.clear();
        kept.forEach(([key, value]) => {
            if (value !== null) window.localStorage.setItem(key, value);
        });
        window.sessionStorage.clear();
    } catch {
        // Storage can be unavailable (private mode / blocked) - safe to ignore.
    }
}

export default function LogoutButton({
    variant = "ghost",
    size = "default",
    className,
    showIcon = true,
    label = "Logout",
    redirectTo = "/login",
}: LogoutButtonProps) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    const [open, setOpen] = useState(false);

    const { mutateAsync: logout, isPending } = useLogout();

    const handleLogout = useCallback(async () => {
        if (isPending) return;

        let backendError: string | null = null;

        try {
            // Backend invalidates the session and clears HttpOnly cookies.
            await logout();
        } catch (error: any) {
            backendError = error?.message || "Server logout failed.";
        } finally {
            // Always wipe local state so the user is never left half signed-in.
            clearClientCookies();
            clearClientStorage();
            queryClient.clear();
        }

        setOpen(false);

        if (backendError) {
            toast.warning("Signed out on this device.", {
                description: `${backendError} Your session may still be active on the server.`,
            });
        } else {
            toast.success("Logged out successfully.", {
                description: "You have been securely logged out.",
            });
        }

        router.replace(redirectTo);
        router.refresh(); // drop cached server components for the old session
    }, [isPending, logout, queryClient, router, redirectTo]);

    return (
        <>
            <Button
                type="button"
                variant={variant}
                size={size}
                className={className}
                isDisabled={isPending}
                onClick={() => setOpen(true)}
                aria-label={size === "icon" ? label : undefined}
            >
                {isPending ? (
                    <Loader2 className="animate-spin" />
                ) : (
                    showIcon && <LogOut />
                )}

                {size !== "icon" && (
                    <span>{isPending ? "Logging out..." : label}</span>
                )}
            </Button>

            {mounted &&
                createPortal(
                    <ConfirmSubmitDialog
                        open={open}
                        onOpenChange={(next) => {
                            if (!isPending) setOpen(next);
                        }}
                        onConfirm={handleLogout}
                        title="Confirm Logout"
                        description="Are you sure you want to log out of your account? You will need to login again to access the university management system."
                        confirmText="Yes, Logout"
                        isLoading={isPending}
                    />,
                    document.body,
                )}
        </>
    );
}