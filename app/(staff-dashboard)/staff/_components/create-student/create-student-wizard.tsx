"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, LoaderCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import StudentFormProgress from "./student-form-progress";
import UserCreateStep from "./user-create-step";
import ProfileCreateStep from "./profile-create-step";
import FinalReviewStep from "./final-review-step";

import {
    loadUserDraft, clearAllDrafts,
    loadProfileDraft,
    type UserDraft,
} from "@/lib/storage";
import { useCreateStudent } from "@/hooks/use-student";
import type { ICreateStudent, IStudentProfileInput } from "@/types/student.type";

export default function CreateStudentWizard() {
    const router = useRouter();

    const [ready, setReady] = useState(false); // avoids SSR/localStorage mismatch
    const [step, setStep] = useState(1);
    const [user, setUser] = useState<UserDraft | null>(null);
    const [profile, setProfile] = useState<IStudentProfileInput | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const { mutateAsync: createStudent } = useCreateStudent();

    useEffect(() => setReady(true), []);

    const goToReview = () => {
        setUser(loadUserDraft());
        // The draft only holds what the form collects; the user id is added on submit.
        setProfile(loadProfileDraft() as IStudentProfileInput | null);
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
            const studentData: ICreateStudent = { ...profile, userId: user.id }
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
        <Card className="gap-0 py-0">
            <div className="border-b border-border bg-card px-4 py-6 sm:px-8">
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

                        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setStep(2)}
                                isDisabled={isSubmitting}
                            >
                                <ArrowLeft />
                                Back
                            </Button>

                            <Button
                                type="button"
                                onClick={handleSubmit}
                                isDisabled={isSubmitting || !user || !profile}
                            >
                                {isSubmitting ? (
                                    <>
                                        <LoaderCircle className="animate-spin" />
                                        Creating student...
                                    </>
                                ) : (
                                    <>
                                        <Send />
                                        Confirm & create student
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