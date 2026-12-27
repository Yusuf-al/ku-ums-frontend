
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { toast } from "sonner";
import {
    ArrowRight,
    CheckCircle2,
    KeyRound,
    Loader2,
    Mail,
    ShieldCheck,
} from "lucide-react";

import { useForgetPassword } from "@/hooks/auth.hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import BackButton from "@/components/shared/BackButton";

export const forgetPassZodSchema = z.object({
    email: z.email("Please enter a valid email address."),
});

function ForgetPasswordPage() {
    const router = useRouter();
    const { mutate: forgetPassword, isPending } = useForgetPassword();

    const form = useForm({
        defaultValues: {
            email: "",
        },

        validators: {
            onSubmit: forgetPassZodSchema,
        },

        onSubmit: ({ value }) => {
            forgetPassword(
                { email: value.email.trim() },
                {
                    onSuccess: () => {
                        toast.success("Password reset OTP has been sent to your email.");

                        router.push(
                            `/reset-password?email=${encodeURIComponent(
                                value.email.trim()
                            )}`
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
        <div className="flex min-h-screen items-center justify-center bg-muted/50 px-4 py-10">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:grid-cols-2">
                {/* Left information section */}
                <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex">
                    <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[35px] border-white/10" />
                    <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[45px] border-white/10" />

                    <div className="relative z-10">
                        <div className="mb-10 flex h-14 w-14 items-center justify-center rounded-xl bg-white/20">
                            <ShieldCheck size={30} />
                        </div>

                        <h1 className="text-3xl font-bold leading-tight">
                            Account Recovery
                            <br />
                            Made Simple
                        </h1>

                        <p className="mt-5 max-w-sm text-sm leading-7 text-white/90">
                            Forgot your password? Don't worry. Enter your registered email
                            address and we'll send you a verification code to reset your
                            password securely.
                        </p>
                    </div>

                    <div className="relative z-10 rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                                <Mail size={20} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">Secure Verification</p>
                                <p className="text-xs text-white/80">
                                    OTP verification protects your account.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form section */}
                <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
                    <div className="mb-8">
                        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-secondary text-primary">
                            <KeyRound size={28} />
                        </div>

                        <p className="mb-2 text-sm font-semibold text-highlight">
                            Password Recovery
                        </p>

                        <h2 className="text-3xl font-bold tracking-tight text-foreground">
                            Forgot Password?
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Enter your registered email address. We'll send you an OTP to
                            verify your identity and reset your password.
                        </p>
                    </div>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            form.handleSubmit();
                        }}
                        className="space-y-6"
                    >
                        <form.Field name="email">
                            {(field) => (
                                <div className="space-y-2">
                                    <Label
                                        htmlFor={field.name}
                                        className="text-sm font-semibold text-foreground"
                                    >
                                        Email Address
                                    </Label>

                                    <div className="relative">
                                        <Mail
                                            size={18}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/70"
                                        />

                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            type="email"
                                            placeholder="Enter your registered email"
                                            autoComplete="email"
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(event) =>
                                                field.handleChange(event.target.value)
                                            }
                                            className="pl-11"
                                        />
                                    </div>

                                    {field.state.meta.errors.length > 0 && (
                                        <p className="text-xs font-medium text-red-500">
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
                            className="w-full"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="animate-spin" />
                                    Sending OTP...
                                </>
                            ) : (
                                <>
                                    Send verification code
                                    <ArrowRight />
                                </>
                            )}
                        </Button>
                    </form>

                    <div className="mt-8 border-t border-border pt-6">
                        <BackButton href="/login">Back to login</BackButton>
                    </div>

                    <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground/70">
                        <CheckCircle2 size={14} className="text-emerald-500" />
                        Your account information is securely protected.
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgetPasswordPage;
