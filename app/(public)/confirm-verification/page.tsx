
"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, MailCheck, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    useEmailVerifyOTP,
    useResendOtp,
    useVerifyEmail,
} from "@/hooks/auth.hooks";
import { KU_LOGO } from "../login/page";
import BackButton from "@/components/shared/BackButton";



function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") ?? "";
    const queryClient = useQueryClient();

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

            // The dashboards check the saved profile, which still says "not verified"
            await queryClient.invalidateQueries({ queryKey: ["auth-user"] });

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
        <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4 py-8">
            <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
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

                    <h1 className="mt-4 text-xl font-bold text-foreground">
                        Khulna University
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        University Management System
                    </p>
                </div>

                {/* Heading */}
                <div className="mb-7">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-secondary text-primary">
                        <MailCheck size={22} />
                    </div>

                    <h2 className="text-2xl font-bold text-foreground">
                        Verify Your Email
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Enter the 6-digit verification code sent to your registered email.
                    </p>
                </div>

                {/* Email */}
                <div className="mb-6 rounded-lg border border-primary/30 bg-secondary px-4 py-3">
                    <p className="text-xs text-muted-foreground">Verification email sent to</p>
                    <p className="mt-1 break-all text-sm font-semibold text-foreground">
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
                            className="text-center text-lg font-semibold"
                            disabled={isVerifying || !email}
                        />
                    </div>

                    <Button
                        type="submit"
                        isDisabled={isVerifying || !email || otp.length !== 6}
                        className="w-full"
                    >
                        {isVerifying ? (
                            <>
                                <Loader2 className="animate-spin" />
                                Verifying...
                            </>
                        ) : (
                            "Verify email"
                        )}
                    </Button>
                </form>

                {/* Resend OTP */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                    <span className="text-sm text-muted-foreground">
                        Didn't receive the code?
                    </span>

                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={countdown > 0 || isResending || !email}
                        className="flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:text-primary disabled:cursor-not-allowed disabled:text-muted-foreground/70"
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

                <div className="mt-7 border-t border-border pt-5">
                    <BackButton href="/login">Back to login</BackButton>
                </div>
            </div>
        </div>
    );
}

function ConfirmVerificationPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-muted/50">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
            }
        >
            <VerifyEmailContent />
        </Suspense>
    );
}

export default ConfirmVerificationPage
