
"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/shared/AuthGuard";
import { useAuth } from "@/context/auth.context";
import { useForm } from "@tanstack/react-form";

import {
    ArrowLeft,
    Eye,
    EyeOff,
    KeyRound,
    LockKeyhole,
    ShieldCheck,
    ShieldCheckIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { changePasswordValidationSchema } from "./password.validation";
import { useRouter } from "next/navigation";
import { useChangePassword } from "@/hooks/user.hook";
import { LogOutApi } from "@/api/auth.api";

import { useQueryClient } from "@tanstack/react-query"

function ChangePasswordPage() {
    const { user, isPending, isError } = useAuth();
    const router = useRouter();

    const {
        mutateAsync: changePassword,
        isPending: isChanging,
    } = useChangePassword();
    const queryClient = useQueryClient()

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const form = useForm({
        defaultValues: {
            email: "",
            oldPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
        validators: {
            onSubmit: changePasswordValidationSchema,
        },

        onSubmit: async ({ value }) => {
            try {
                await changePassword({
                    email: value.email,
                    oldPassword: value.oldPassword,
                    newPassword: value.newPassword,
                });

                toast.success("Password changed successfully! Please login again.");

                queryClient.setQueryData(["auth-user"], null);
                await LogOutApi();

                router.replace("/login");
            } catch (error: any) {
                toast.error(error?.message || "Failed to change password.");
            }
        },
    });

    // Update email when authenticated user information becomes available.
    useEffect(() => {
        if (user?.email) {
            form.setFieldValue("email", user.email);
        }
    }, [user?.email]);

    if (isPending) {
        return (
            <AuthGuard>
                <div className="flex min-h-[70vh] items-center justify-center">
                    <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
                        <div className="size-5 animate-spin rounded-full border-2 border-[#00AEEF] border-t-transparent" />
                        Loading account information...
                    </div>
                </div>
            </AuthGuard>
        );
    }

    if (isError || !user) {
        return (
            <AuthGuard>
                <div className="flex min-h-[70vh] items-center justify-center px-4">
                    <div className="rounded-2xl border border-rose-100 bg-white p-8 text-center shadow-sm">
                        <ShieldCheck className="mx-auto size-10 text-rose-500" />
                        <h2 className="mt-4 font-bold text-[#17364D]">
                            Unable to load account
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Please refresh the page and try again.
                        </p>
                    </div>
                </div>
            </AuthGuard>
        );
    }

    return (
        <AuthGuard>
            <div className="min-h-screen bg-slate-50/80 px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-5xl">

                    {/* Page Heading */}
                    <div className="mb-7">
                        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-400">
                            <span>Account Settings</span>
                            <span>/</span>
                            <span className="text-[#007FAE]">Change Password</span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-[#17364D] sm:text-3xl">
                            Change Password
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                            Update your account password regularly to keep your university
                            account secure.
                        </p>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">

                        {/* Change Password Form */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                            {/* Card Header */}
                            <div className="border-b border-slate-100 bg-gradient-to-r from-[#E5F7FD] to-white px-5 py-5 sm:px-7">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-xl bg-[#00AEEF]/10 text-[#007FAE]">
                                        <KeyRound className="size-5" />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-[#17364D]">
                                            Password Information
                                        </h2>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Enter your current and new password
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    form.handleSubmit();
                                }}
                                className="space-y-6 p-5 sm:p-7"
                            >

                                {/* Email */}
                                <form.Field name="email">
                                    {(field) => (
                                        <div className="space-y-2">
                                            <Label className="text-sm font-semibold text-[#17364D]">
                                                Account Email
                                            </Label>

                                            <div className="relative">
                                                <Input
                                                    value={field.state.value}
                                                    readOnly
                                                    className="h-11 rounded-lg border-slate-200 bg-slate-50 pl-10 text-slate-500 focus-visible:ring-[#00AEEF]"
                                                />
                                                <ShieldCheckIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                            </div>

                                            <p className="text-xs text-slate-400">
                                                Your authenticated account email.
                                            </p>
                                        </div>
                                    )}
                                </form.Field>

                                {/* Current Password */}
                                <form.Field
                                    name="oldPassword"
                                    validators={{
                                        onBlur: ({ value }) =>
                                            !value ? "Current password is required" : undefined,
                                    }}
                                >
                                    {(field) => (
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="oldPassword"
                                                className="text-sm font-semibold text-[#17364D]"
                                            >
                                                Current Password
                                            </Label>

                                            <div className="relative">
                                                <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                                <Input
                                                    id="oldPassword"
                                                    type={showOldPassword ? "text" : "password"}
                                                    placeholder="Enter your current password"
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(event) =>
                                                        field.handleChange(event.target.value)
                                                    }
                                                    className="h-11 rounded-lg border-slate-200 pl-10 pr-11 focus-visible:ring-[#00AEEF]"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setShowOldPassword(!showOldPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-[#007FAE]"
                                                    aria-label={
                                                        showOldPassword
                                                            ? "Hide current password"
                                                            : "Show current password"
                                                    }
                                                >
                                                    {showOldPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            {field.state.meta.errors.length > 0 && (
                                                <p className="text-xs text-red-500">
                                                    {field.state.meta.errors.join(", ")}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </form.Field>

                                <div className="border-t border-dashed border-slate-200" />

                                {/* New Password */}
                                <form.Field
                                    name="newPassword"
                                    validators={{
                                        onBlur: ({ value }) => {
                                            if (!value) return "New password is required";
                                            if (value.length < 8) {
                                                return "Password must contain at least 8 characters";
                                            }
                                            if (value === form.getFieldValue("oldPassword")) {
                                                return "New password must be different from current password";
                                            }
                                            return undefined;
                                        },
                                    }}
                                >
                                    {(field) => (
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="newPassword"
                                                className="text-sm font-semibold text-[#17364D]"
                                            >
                                                New Password
                                            </Label>

                                            <div className="relative">
                                                <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                                <Input
                                                    id="newPassword"
                                                    type={showNewPassword ? "text" : "password"}
                                                    placeholder="Enter your new password"
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(event) =>
                                                        field.handleChange(event.target.value)
                                                    }
                                                    className="h-11 rounded-lg border-slate-200 pl-10 pr-11 focus-visible:ring-[#00AEEF]"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#007FAE]"
                                                    aria-label={
                                                        showNewPassword
                                                            ? "Hide new password"
                                                            : "Show new password"
                                                    }
                                                >
                                                    {showNewPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            {field.state.meta.errors.length > 0 && (
                                                <p className="text-xs text-red-500">
                                                    {field.state.meta.errors.join(", ")}
                                                </p>
                                            )}

                                            <p className="text-xs text-slate-400">
                                                Use at least 8 characters.
                                            </p>
                                        </div>
                                    )}
                                </form.Field>

                                {/* Confirm Password */}
                                <form.Field
                                    name="confirmPassword"
                                    validators={{
                                        onBlur: ({ value }) =>
                                            value !== form.getFieldValue("newPassword")
                                                ? "Passwords do not match"
                                                : undefined,
                                    }}
                                >
                                    {(field) => (
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="confirmPassword"
                                                className="text-sm font-semibold text-[#17364D]"
                                            >
                                                Confirm New Password
                                            </Label>

                                            <div className="relative">
                                                <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                                                <Input
                                                    id="confirmPassword"
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    placeholder="Re-enter your new password"
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(event) =>
                                                        field.handleChange(event.target.value)
                                                    }
                                                    className="h-11 rounded-lg border-slate-200 pl-10 pr-11 focus-visible:ring-[#00AEEF]"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowConfirmPassword(!showConfirmPassword)
                                                    }
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#007FAE]"
                                                    aria-label={
                                                        showConfirmPassword
                                                            ? "Hide confirm password"
                                                            : "Show confirm password"
                                                    }
                                                >
                                                    {showConfirmPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            {field.state.meta.errors.length > 0 && (
                                                <p className="text-xs text-red-500">
                                                    {field.state.meta.errors.join(", ")}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </form.Field>

                                {/* Actions */}
                                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        isDisabled={isChanging}
                                        onClick={() => form.reset()}
                                        className="h-11 rounded-lg border-slate-200 px-5 font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        Reset
                                    </Button>

                                    <Button
                                        type="submit"
                                        isDisabled={isChanging || !user.email}
                                        className="h-11 rounded-lg bg-[#00AEEF] px-6 font-semibold text-white shadow-sm transition-all hover:bg-[#0095CC] disabled:opacity-60"
                                    >
                                        {isChanging ? (
                                            <>
                                                <div className="mr-2 size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                Updating Password...
                                            </>
                                        ) : (
                                            <>
                                                <ShieldCheck className="mr-2 size-4" />
                                                Update Password
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </div>

                        {/* Security Information */}
                        <aside className="space-y-5">
                            <div className="rounded-2xl border border-cyan-100 bg-gradient-to-br from-[#E5F7FD] to-white p-5">
                                <div className="flex size-11 items-center justify-center rounded-xl bg-white text-[#007FAE] shadow-sm">
                                    <ShieldCheck className="size-6" />
                                </div>

                                <h3 className="mt-4 font-bold text-[#17364D]">
                                    Account Security
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Protect your KU account by choosing a strong, unique
                                    password.
                                </p>

                                <div className="mt-5 space-y-3">
                                    {[
                                        "Use at least 8 characters",
                                        "Avoid reusing old passwords",
                                        "Never share your password",
                                        "Keep your login credentials private",
                                    ].map((tip, index) => (
                                        <div key={index} className="flex items-start gap-2.5">
                                            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                            <p className="text-xs leading-5 text-slate-600">
                                                {tip}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-orange-100 bg-orange-50/70 p-5">
                                <div className="flex items-center gap-2">
                                    <div className="size-2 rounded-full bg-[#F58220]" />
                                    <h3 className="text-sm font-bold text-[#17364D]">
                                        Security Reminder
                                    </h3>
                                </div>

                                <p className="mt-3 text-xs leading-6 text-slate-600">
                                    If you did not request a password change, contact your
                                    university system administrator.
                                </p>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </AuthGuard>
    );
}

export default ChangePasswordPage;
