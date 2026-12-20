"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Eye,
    EyeOff,
    IdCard,
    KeyRound,
    Loader2,
    LockKeyhole,
    Mail,
    RefreshCw,
    ShieldCheck,
} from "lucide-react";

import { useForgetPassword, useResendOtp, useResetPassword } from "@/hooks/auth.hooks";
import { resetPassZodSchema } from "./reset-password.validation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const OTP_LENGTH = 6;

/* ------------------------------------------------------------------ */
/* OTP input: separate boxes, paste support, arrow/backspace handling  */
/* ------------------------------------------------------------------ */
type OtpInputProps = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    hasError?: boolean;
    length?: number;
};

function OtpInput({
    id,
    value,
    onChange,
    onBlur,
    hasError,
    length = OTP_LENGTH,
}: OtpInputProps) {
    const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
    const digits = Array.from({ length }, (_, i) => value[i] ?? "");

    const focusAt = (index: number) => {
        const target = Math.min(Math.max(index, 0), length - 1);
        inputsRef.current[target]?.focus();
        inputsRef.current[target]?.select();
    };

    const handleChange = (
        index: number,
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const raw = event.target.value.replace(/\D/g, "");

        if (!raw) {
            const next = [...digits];
            next[index] = "";
            onChange(next.join(""));
            return;
        }

        const next = [...digits];
        let cursor = index;
        for (const char of raw) {
            if (cursor >= length) break;
            next[cursor] = char;
            cursor += 1;
        }

        onChange(next.join(""));
        focusAt(cursor);
    };

    const handleKeyDown = (
        index: number,
        event: React.KeyboardEvent<HTMLInputElement>
    ) => {
        if (event.key === "Backspace") {
            event.preventDefault();
            const next = [...digits];

            if (next[index]) {
                next[index] = "";
                onChange(next.join(""));
            } else if (index > 0) {
                next[index - 1] = "";
                onChange(next.join(""));
                focusAt(index - 1);
            }
        } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            focusAt(index - 1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            focusAt(index + 1);
        }
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
        event.preventDefault();
        const pasted = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, length);

        if (!pasted) return;
        onChange(pasted);
        focusAt(pasted.length);
    };

    return (
        <div
            className="flex items-center justify-between gap-2"
            role="group"
            aria-label="One-time password"
        >
            {digits.map((digit, index) => (
                <input
                    key={index}
                    id={index === 0 ? id : `${id}-${index}`}
                    ref={(el) => {
                        inputsRef.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`Digit ${index + 1}`}
                    value={digit}
                    onChange={(event) => handleChange(index, event)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onPaste={handlePaste}
                    onFocus={(event) => event.target.select()}
                    onBlur={onBlur}
                    className={[
                        "h-12 w-full min-w-0 rounded-xl border bg-white text-center text-lg font-bold text-[#17364D] outline-none transition-all",
                        "focus:border-[#00AEEF] focus:ring-4 focus:ring-[#00AEEF]/15",
                        digit ? "border-[#00AEEF] bg-[#F0FAFE]" : "border-slate-200",
                        hasError ? "border-red-400 bg-red-50/40" : "",
                    ].join(" ")}
                />
            ))}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */
function FieldErrors({ errors }: { errors: unknown[] }) {
    if (errors.length === 0) return null;

    return (
        <p className="text-xs text-red-500">
            {errors
                .map((error) =>
                    typeof error === "string"
                        ? error
                        : (error as { message?: string })?.message
                )
                .join(", ")}
        </p>
    );
}

function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") ?? "";

    const { mutate: resetPassword, isPending } = useResetPassword();
    const { mutate: resendOtp } = useResendOtp();
    const { mutate: forgetPassword } = useForgetPassword();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [countdown, setCountdown] = useState(60);
    const [isResending, setIsResending] = useState(false);

    // OTP countdown
    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setInterval(() => {
            setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [countdown]);

    const form = useForm({
        defaultValues: {
            uid: "",
            password: "",
            confirmPassword: "",
            otp: "",
        },

        validators: {
            onSubmit: resetPassZodSchema,
        },

        onSubmit: ({ value }) => {
            const resetPasswordData = {
                uid: value.uid.trim(),
                password: value.password,
                email,
                otp: value.otp.trim(),
            };

            resetPassword(resetPasswordData, {
                onSuccess: () => {
                    toast.success("Password reset successfully!", {
                        description: "Please login with your new password.",
                    });

                    router.replace("/login");
                },

                onError: (error) => {
                    toast.error(
                        error?.message || "Unable to reset password. Please try again."
                    );
                },
            });
        },
    });

    const handleResendOtp = () => {
        if (countdown > 0 || !email) return;

        try {
            setIsResending(true);

            const userEmail = {
                email,
            };
            forgetPassword(userEmail, {
                onSuccess: () => {
                    setCountdown(10);
                    toast.success("A new OTP has been sent to your email.");
                },
                onError: () => {
                    toast.error("Failed to resend OTP. Please try again.");
                },
            });
        } catch (error) {
            toast.error("Failed to resend OTP.");
        } finally {
            setIsResending(false);
        }
    };

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
    };

    return (
        <div className="h-dvh w-full overflow-hidden bg-white">
            <div className="grid h-full w-full lg:grid-cols-[2fr_3fr]">
                {/* ---------------- Left information section ---------------- */}
                <aside className="relative hidden h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#00AEEF] via-[#0A9CDC] to-[#0780B8] p-10 text-white lg:flex xl:p-14">
                    <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[35px] border-white/10" />
                    <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[45px] border-white/10" />
                    <div className="absolute right-10 top-1/2 h-24 w-24 rounded-full bg-white/5" />

                    <div className="relative z-10">
                        <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30 backdrop-blur-sm">
                            <ShieldCheck size={30} />
                        </div>

                        <h1 className="text-3xl font-bold leading-tight xl:text-4xl">
                            Secure Your
                            <br />
                            University Account
                        </h1>

                        <p className="mt-4 max-w-sm text-sm leading-7 text-white/90">
                            Verify your identity using the OTP sent to your registered email
                            address, then create a new password for your account.
                        </p>

                        <ol className="mt-8 space-y-4">
                            {[
                                "Verify your email with OTP",
                                "Create a strong new password",
                                "Secure your account",
                            ].map((step, index) => (
                                <li key={step} className="flex items-center gap-3">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold ring-1 ring-white/30">
                                        {index + 1}
                                    </span>
                                    <span className="text-sm">{step}</span>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="relative z-10 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <LockKeyhole size={22} />
                            <div>
                                <p className="text-sm font-semibold">Account Protection</p>
                                <p className="text-xs text-white/80">
                                    Keep your password private and secure.
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ------------------------ Form section ------------------------ */}
                <main className="flex h-full items-center justify-center overflow-y-auto bg-slate-50/60 px-5 py-4 sm:px-10">
                    <div className="w-full max-w-md">
                        {/* Header */}
                        <div className="mb-4 flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E6F7FD] text-[#00AEEF]">
                                <KeyRound size={24} />
                            </div>

                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F58220]">
                                    Account Recovery
                                </p>
                                <h2 className="text-2xl font-bold tracking-tight text-[#17364D]">
                                    Reset Password
                                </h2>
                            </div>
                        </div>

                        {/* Registered email */}
                        <div className="mb-4 flex items-center gap-3 rounded-xl border border-[#BCEBFA] bg-[#F0FAFE] px-3.5 py-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#00AEEF] shadow-sm">
                                <Mail size={17} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-[11px] font-medium text-slate-500">
                                    Verification code sent to
                                </p>
                                <p className="truncate text-sm font-semibold text-[#17364D]">
                                    {email || "No email provided"}
                                </p>
                            </div>
                        </div>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                form.handleSubmit();
                            }}
                            className="space-y-3.5"
                        >
                            {/* User ID */}
                            <form.Field name="uid">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <Label htmlFor={field.name}>User ID</Label>
                                        <div className="relative">
                                            <IdCard
                                                size={17}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <Input
                                                id={field.name}
                                                placeholder="Enter your university user ID"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) =>
                                                    field.handleChange(event.target.value)
                                                }
                                                className="h-11 rounded-xl border-slate-200 bg-white pl-10 focus-visible:border-[#00AEEF]"
                                            />
                                        </div>
                                        <FieldErrors errors={field.state.meta.errors} />
                                    </div>
                                )}
                            </form.Field>

                            {/* OTP */}
                            <form.Field name="otp">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor={field.name}>
                                                Verification Code (OTP)
                                            </Label>

                                            {countdown > 0 ? (
                                                <span className="text-xs font-medium tabular-nums text-slate-500">
                                                    Resend in{" "}
                                                    <span className="text-[#00AEEF]">
                                                        {formatTime(countdown)}
                                                    </span>
                                                </span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={handleResendOtp}
                                                    disabled={isResending}
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#00AEEF] hover:text-[#007FAE] disabled:opacity-60"
                                                >
                                                    <RefreshCw
                                                        size={12}
                                                        className={isResending ? "animate-spin" : ""}
                                                    />
                                                    Resend OTP
                                                </button>
                                            )}
                                        </div>

                                        <OtpInput
                                            id={field.name}
                                            value={field.state.value}
                                            onChange={field.handleChange}
                                            onBlur={field.handleBlur}
                                            hasError={field.state.meta.errors.length > 0}
                                        />

                                        <FieldErrors errors={field.state.meta.errors} />
                                    </div>
                                )}
                            </form.Field>

                            {/* New password */}
                            <form.Field name="password">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <Label htmlFor={field.name}>New Password</Label>
                                        <div className="relative">
                                            <LockKeyhole
                                                size={17}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <Input
                                                id={field.name}
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Enter new password"
                                                autoComplete="new-password"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) =>
                                                    field.handleChange(event.target.value)
                                                }
                                                className="h-11 rounded-xl border-slate-200 bg-white pl-10 pr-12 focus-visible:border-[#00AEEF]"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#00AEEF]"
                                                aria-label={
                                                    showPassword ? "Hide password" : "Show password"
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>
                                        </div>
                                        <FieldErrors errors={field.state.meta.errors} />
                                    </div>
                                )}
                            </form.Field>

                            {/* Confirm password */}
                            <form.Field name="confirmPassword">
                                {(field) => (
                                    <div className="space-y-1.5">
                                        <Label htmlFor={field.name}>Confirm New Password</Label>
                                        <div className="relative">
                                            <LockKeyhole
                                                size={17}
                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                            />
                                            <Input
                                                id={field.name}
                                                type={showConfirmPassword ? "text" : "password"}
                                                placeholder="Confirm new password"
                                                autoComplete="new-password"
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={(event) =>
                                                    field.handleChange(event.target.value)
                                                }
                                                className="h-11 rounded-xl border-slate-200 bg-white pl-10 pr-12 focus-visible:border-[#00AEEF]"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowConfirmPassword((prev) => !prev)
                                                }
                                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#00AEEF]"
                                                aria-label={
                                                    showConfirmPassword
                                                        ? "Hide confirm password"
                                                        : "Show confirm password"
                                                }
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>
                                        </div>
                                        <FieldErrors errors={field.state.meta.errors} />
                                    </div>
                                )}
                            </form.Field>

                            <Button
                                type="submit"
                                isDisabled={isPending || !email}
                                className="h-11 w-full rounded-xl bg-[#00AEEF] text-sm font-semibold text-white shadow-md shadow-[#00AEEF]/25 transition-all hover:bg-[#0098D1] disabled:opacity-70"
                            >
                                {isPending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Resetting Password...
                                    </>
                                ) : (
                                    <>
                                        Reset Password
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </form>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
                            <button
                                type="button"
                                onClick={() => router.push("/login")}
                                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-[#00AEEF]"
                            >
                                <ArrowLeft size={16} />
                                Back to Login
                            </button>

                            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <CheckCircle2 size={14} className="text-emerald-500" />
                                Securely protected
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

/**
 * useSearchParams() needs a Suspense boundary so the page can still be
 * prerendered at build time; the query string is only read in the browser.
 */
export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="flex h-dvh w-full items-center justify-center bg-slate-50/60">
                    <Loader2 className="h-6 w-6 animate-spin text-[#00AEEF]" />
                </div>
            }
        >
            <ResetPasswordContent />
        </Suspense>
    );
}