
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, Loader2, Mail } from "lucide-react";

import { useEmailVerifyOTP } from "@/hooks/auth.hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import BackButton from "@/components/shared/BackButton";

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
                        <Mail size={22} />
                    </div>

                    <h2 className="text-2xl font-bold text-foreground">
                        Verify Your Email
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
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
                        className="w-full"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="animate-spin" />
                                Sending OTP...
                            </>
                        ) : (
                            <>
                                Send Verification OTP
                                <ArrowRight />
                            </>
                        )}
                    </Button>
                </form>

                <div className="mt-7 border-t border-border pt-5">
                    <BackButton href="/login">Back to login</BackButton>
                </div>
            </div>
        </div>
    );
}

export default VerifyEmailPage;
