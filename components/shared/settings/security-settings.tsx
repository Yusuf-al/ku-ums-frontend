"use client";

import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Eye, EyeOff, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { settingsPasswordSchema } from "@/app/(public)/change-password/password.validation";
import ConfirmSubmitDialog from "@/components/shared/ConfirmSubmitDialog";
import SectionCard from "@/components/shared/profile/section-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogoutOtherDevices } from "@/hooks/auth.hooks";
import { useChangePassword } from "@/hooks/user.hook";

const FIELDS = [
    { name: "oldPassword", label: "Current password", autoComplete: "current-password" },
    { name: "newPassword", label: "New password", autoComplete: "new-password" },
    { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
] as const;

const messageOf = (error: unknown, fallback: string) =>
    error instanceof Error && error.message ? error.message : fallback;

function ChangePasswordForm() {
    const [visible, setVisible] = useState(false);
    const { mutateAsync: changePassword, isPending } = useChangePassword();

    const form = useForm({
        defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
        validators: { onSubmit: settingsPasswordSchema },
        onSubmit: async ({ value }) => {
            try {
                await changePassword({
                    oldPassword: value.oldPassword,
                    newPassword: value.newPassword,
                });
                form.reset();
                toast.success("Password changed.", {
                    description: "Your other devices have been logged out.",
                });
            } catch (error) {
                toast.error(messageOf(error, "Failed to change password."));
            }
        },
    });

    return (
        <form
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                void form.handleSubmit();
            }}
            className="max-w-md space-y-4"
        >
            {FIELDS.map(({ name, label, autoComplete }) => (
                <form.Field key={name} name={name}>
                    {(field) => {
                        const error = field.state.meta.errors[0]?.message;

                        return (
                            <div className="space-y-2">
                                <Label htmlFor={name}>{label}</Label>
                                <Input
                                    id={name}
                                    type={visible ? "text" : "password"}
                                    autoComplete={autoComplete}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => field.handleChange(event.target.value)}
                                    aria-invalid={!!error}
                                    aria-describedby={error ? `${name}-error` : undefined}
                                />
                                {error && (
                                    <p id={`${name}-error`} className="text-xs text-destructive">
                                        {error}
                                    </p>
                                )}
                            </div>
                        );
                    }}
                </form.Field>
            ))}

            <p className="text-xs leading-5 text-muted-foreground">
                Use at least 6 characters, with an uppercase and a lowercase letter, a number and a
                special character. Changing it also logs out your other devices.
            </p>

            <div className="flex flex-wrap gap-3">
                <Button type="submit" isDisabled={isPending}>
                    {isPending && <Loader2 className="animate-spin" />}
                    {isPending ? "Saving..." : "Change password"}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setVisible(!visible)}>
                    {visible ? <EyeOff /> : <Eye />}
                    {visible ? "Hide" : "Show"}
                </Button>
            </div>
        </form>
    );
}

function OtherDevices() {
    const [open, setOpen] = useState(false);
    const { mutateAsync: logoutOthers, isPending } = useLogoutOtherDevices();

    const handleConfirm = async () => {
        try {
            await logoutOthers();
            toast.success("Your other devices have been logged out.");
        } catch (error) {
            toast.error(messageOf(error, "Failed to log out your other devices."));
        } finally {
            setOpen(false);
        }
    };

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h3 className="text-sm font-semibold text-foreground">Other devices</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Log out everywhere else, including the mobile app. You stay logged in here.
                </p>
            </div>

            <Button type="button" variant="danger" onClick={() => setOpen(true)}>
                <LogOut />
                Log out other devices
            </Button>

            <ConfirmSubmitDialog
                open={open}
                onOpenChange={setOpen}
                onConfirm={handleConfirm}
                title="Log out other devices?"
                description="Every other browser and phone will need your password to log in again."
                confirmText="Log out"
                isLoading={isPending}
            />
        </div>
    );
}

export default function SecuritySettings() {
    return (
        <SectionCard
            icon={ShieldCheck}
            title="Password and security"
            description="Change your password and control where you are logged in"
        >
            <ChangePasswordForm />
            <div className="my-6 border-t border-border" />
            <OtherDevices />
        </SectionCard>
    );
}
