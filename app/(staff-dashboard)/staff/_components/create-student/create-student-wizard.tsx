"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ofetch } from "ofetch";
import { toast } from "sonner";
import { ArrowLeft, LoaderCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCreateUser } from "@/hooks/user.hook";
import type { IUser } from "@/types/user.types";

import StudentFormProgress from "./student-form-progress";
import UserCreateStep from "./user-create-step";
import ProfileCreateStep from "./profile-create-step";
import FinalReviewStep from "./final-review-step";
import type { IStudentProfile } from "./types";

import {
    loadUserDraft, clearAllDrafts,
    loadProfileDraft,
    type UserDraft,
} from "@/lib/storage";
import { useCreateStudent } from "@/hooks/use-student";

export default function CreateStudentWizard() {
    const router = useRouter();
    const { mutateAsync: createUser } = useCreateUser();

    const [ready, setReady] = useState(false); // avoids SSR/localStorage mismatch
    const [step, setStep] = useState(1);
    const [user, setUser] = useState<UserDraft | null>(null);
    const [profile, setProfile] = useState<IStudentProfile | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    // If the user was created but the profile call failed, a retry must not create the user twice.
    const [createdUserId, setCreatedUserId] = useState<string | null>(null);

    const { mutateAsync: createStudent, isPending } = useCreateStudent()

    useEffect(() => setReady(true), []);

    const goToReview = () => {
        setUser(loadUserDraft());
        setProfile(loadProfileDraft());
        setSubmitError("");
        setStep(3);
    };

    const handleSubmit = async () => {
        if (!user || !profile) {
            setSubmitError("Missing account or profile data. Please complete the previous steps.");
            return;
        }

        setIsSubmitting(true);
        setSubmitError("");

        try {
            const studentData = { ...profile, userId: user.id }
            await createStudent(studentData)

            clearAllDrafts();
            toast.success("Student created successfully.");
            router.push("/staff/dashboard/students");
        } catch (error) {
            setSubmitError(
                error instanceof Error ? error.message : "Could not create the student.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!ready) return null;

    return (
        <Card className="overflow-hidden border-slate-200 shadow-sm">
            <div className="border-b border-slate-100 bg-white px-4 py-6 sm:px-8">
                <StudentFormProgress currentStep={step} />
            </div>

            <CardContent className="p-4 sm:p-8">
                {submitError && (
                    <div
                        role="alert"
                        className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        {submitError}
                    </div>
                )}

                {step === 1 && <UserCreateStep role="STUDENT" onNext={() => setStep(2)} />}

                {step === 2 && (
                    <ProfileCreateStep onBack={() => setStep(1)} onNext={goToReview} />
                )}

                {step === 3 && (
                    <>
                        <FinalReviewStep
                            user={user}
                            profile={profile}
                            onEditUser={() => setStep(1)}
                            onEditProfile={() => setStep(2)}
                        />

                        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStep(2)}
                                isDisabled={isSubmitting}
                                className="gap-2"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Back
                            </Button>

                            <Button
                                type="button"
                                onClick={handleSubmit}
                                isDisabled={isSubmitting || !user || !profile}
                                className="gap-2 bg-cyan-700 text-white hover:bg-cyan-800"
                            >
                                {isSubmitting ? (
                                    <>
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        Creating Student...
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-4 w-4" />
                                        Confirm & Create Student
                                    </>
                                )}
                            </Button>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}