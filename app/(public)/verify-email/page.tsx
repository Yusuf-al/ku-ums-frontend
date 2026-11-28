
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react";

import { useEmailVerifyOTP } from "@/hooks/auth.hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const KU_LOGO =
    "https://upload.wikimedia.org/wikipedia/en/1/13/Khulna_University_Logo.svg";

export const sendOTPZodSchema = z.object({
    email: z.email("Please enter a valid email address."),
});

function VerifyEmailPage() {
    const router = useRouter();
    const { mutate: sendOTP, isPending } = useEmailVerifyOTP();

    const form = useForm({
        defaultValues: {
            email: "",
        },
        validators: {
            onSubmit: sendOTPZodSchema,
        },
        onSubmit: ({ value }) => {
            const email = value.email.trim();

            sendOTP(
                { email },
                {
                    onSuccess: () => {
                        toast.success("Verification OTP has been sent.");

                        router.push(
                            `/confirm-verification?email=${encodeURIComponent(email)}`
                        );
                    },
                    onError: (error) => {
                        toast.error(
                            error?.message || "Failed to send OTP. Please try again."
                        );
                    },
                }
            );
        },
    });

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
                        <Mail size={22} />
                    </div>

                    <h2 className="text-2xl font-bold text-[#17364D]">
                        Verify Your Email
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        Enter your registered email address. We'll send you a
                        verification code to verify your account.
                    </p>
                </div>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        form.handleSubmit();
                    }}
                    className="space-y-5"
                >
                    <form.Field name="email">
                        {(field) => (
                            <div className="space-y-2">
                                <Label htmlFor={field.name}>Email Address</Label>

                                <Input
                                    id={field.name}
                                    type="email"
                                    placeholder="Enter your email address"
                                    autoComplete="email"
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                        field.handleChange(event.target.value)
                                    }
                                    className="h-11 focus-visible:border-[#00AEEF] focus-visible:ring-[#00AEEF]/20"
                                />

                                {field.state.meta.errors.length > 0 && (
                                    <p className="text-xs text-red-500">
                                        {field.state.meta.errors
                                            .map((error) =>
                                                typeof error === "string" ? error : error!.message
                                            )
                                            .join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </form.Field>

                    <Button
                        type="submit"
                        isDisabled={isPending}
                        className="h-11 w-full bg-[#00AEEF] font-semibold hover:bg-[#0098D1]"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Sending OTP...
                            </>
                        ) : (
                            <>
                                Send Verification OTP
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                        )}
                    </Button>
                </form>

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

export default VerifyEmailPage;
