
"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, MailCheck, RotateCw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    useEmailVerifyOTP,
    useResendOtp,
    useVerifyEmail,
} from "@/hooks/auth.hooks";
import { KU_LOGO } from "../login/page";



function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") ?? "";

    const [otp, setOtp] = useState("");
    const [countdown, setCountdown] = useState(60);

    const { mutateAsync: verifyEmail, isPending: isVerifying } =
        useVerifyEmail();

    const { mutateAsync: sendOTP, isPending } = useEmailVerifyOTP();

    const { mutateAsync: resendOtp, isPending: isResending } =
        useResendOtp();

    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [countdown]);

    const handleVerify = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!email) {
            toast.error("Email address is missing. Please request a new OTP.");
            return;
        }

        if (!/^\d{6}$/.test(otp)) {
            toast.error("Please enter a valid 6-digit OTP.");
            return;
        }

        try {
            await verifyEmail({ email, otp });

            toast.success("Email verified successfully!");
            router.replace("/login");
        } catch (error: any) {
            toast.error(error?.message || "Email verification failed.");
        }
    };

    const handleResend = async () => {
        if (countdown > 0 || isResending || !email) return;

        try {
            await sendOTP({ email });

            setCountdown(60);
            setOtp("");

            toast.success("A new OTP has been sent to your email.");
        } catch (error: any) {
            toast.error(error?.message || "Failed to resend OTP. Please try again.");
        }
    };

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                {/* Logo */}
                <div className="mb-8 flex flex-col items-center text-center">
                    <Image
                        src={KU_LOGO}
                        alt="Khulna University Logo"
                        width={75}
                        height={75}
                        priority
                        unoptimized
                    />

                    <h1 className="mt-4 text-xl font-bold text-[#17364D]">
                        Khulna University
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        University Management System
                    </p>
                </div>

                {/* Heading */}
                <div className="mb-7">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#00AEEF]">
                        <MailCheck size={22} />
                    </div>

                    <h2 className="text-2xl font-bold text-[#17364D]">
                        Verify Your Email
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        Enter the 6-digit verification code sent to your registered email.
                    </p>
                </div>

                {/* Email */}
                <div className="mb-6 rounded-lg border border-sky-100 bg-sky-50 px-4 py-3">
                    <p className="text-xs text-slate-500">Verification email sent to</p>
                    <p className="mt-1 break-all text-sm font-semibold text-[#17364D]">
                        {email || "Email not provided"}
                    </p>
                </div>

                <form onSubmit={handleVerify} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="otp">Verification Code</Label>

                        <Input
                            id="otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(event) =>
                                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                            className="h-12 text-center text-lg font-semibold tracking-[0.5em] focus-visible:border-[#00AEEF] focus-visible:ring-[#00AEEF]/20"
                            disabled={isVerifying || !email}
                        />
                    </div>

                    <Button
                        type="submit"
                        isDisabled={isVerifying || !email || otp.length !== 6}
                        className="h-11 w-full bg-[#00AEEF] font-semibold hover:bg-[#0098D1]"
                    >
                        {isVerifying ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Verifying...
                            </>
                        ) : (
                            "Verify Email"
                        )}
                    </Button>
                </form>

                {/* Resend OTP */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <span className="text-sm text-slate-500">
                        Didn't receive the code?
                    </span>

                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={countdown > 0 || isResending || !email}
                        className="flex items-center gap-1.5 text-sm font-semibold text-[#00AEEF] transition hover:text-[#007FAE] disabled:cursor-not-allowed disabled:text-slate-400"
                    >
                        {isResending ? (
                            <Loader2 size={15} className="animate-spin" />
                        ) : (
                            <RotateCw size={15} />
                        )}

                        {isResending
                            ? "Sending..."
                            : countdown > 0
                                ? `Resend in ${formatTime(countdown)}`
                                : "Resend OTP"}
                    </button>
                </div>

                <div className="mt-7 border-t border-slate-100 pt-5">
                    <button
                        type="button"
                        onClick={() => router.push("/login")}
                        className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#00AEEF]"
                    >
                        <ArrowLeft size={16} />
                        Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
}

function ConfirmVerificationPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-50">
                    <Loader2 className="h-7 w-7 animate-spin text-[#00AEEF]" />
                </div>
            }
        >
            <VerifyEmailContent />
        </Suspense>
    );
}

export default ConfirmVerificationPage
