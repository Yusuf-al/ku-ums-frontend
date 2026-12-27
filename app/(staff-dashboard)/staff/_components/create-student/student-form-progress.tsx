"use client";

import { Check } from "lucide-react";

const steps = [
    { title: "User Create", description: "Account information" },
    { title: "Profile Create", description: "Student information" },
    { title: "Final Check", description: "Review and submit" },
];

interface StudentFormProgressProps {
    currentStep: number;
}

export default function StudentFormProgress({
    currentStep,
}: StudentFormProgressProps) {
    return (
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {steps.map((step, index) => {
                const stepNumber = index + 1;
                const completed = currentStep > stepNumber;
                const active = currentStep === stepNumber;

                return (
                    <div key={step.title} className="relative">
                        <div className="flex flex-col items-center text-center">
                            <div
                                className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold ${completed
                                    ? "border-primary bg-primary text-white"
                                    : active
                                        ? "border-primary bg-secondary text-primary"
                                        : "border-border bg-card text-muted-foreground"
                                    }`}
                            >
                                {completed ? (
                                    <Check className="h-5 w-5" />
                                ) : (
                                    stepNumber
                                )}
                            </div>

                            <p
                                className={`text-xs font-semibold sm:text-sm ${active || completed
                                    ? "text-foreground"
                                    : "text-muted-foreground"
                                    }`}
                            >
                                {step.title}
                            </p>

                            <p className="mt-1 hidden text-xs text-muted-foreground sm:block">
                                {step.description}
                            </p>
                        </div>

                        {index < steps.length - 1 && (
                            <div
                                className={`absolute left-[65%] top-5 h-0.5 w-[70%] ${completed ? "bg-primary" : "bg-slate-200"
                                    }`}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}