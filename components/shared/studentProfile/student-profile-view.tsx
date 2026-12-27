import type { ReactNode } from "react";
import { GraduationCap } from "lucide-react";


import StudentProfileHeader from "./student-profile-header";
import StudentProfileDetails from "./student-profile-details";
import type { StudentProfile } from "./student-profile.types";
import BackButton from "@/components/shared/BackButton";

interface Props {
    student: StudentProfile;
    backHref?: string;
    backLabel?: string;
    title?: string;
    /** Buttons next to the title */
    actions?: ReactNode;
    /** Sections below the personal details */
    children?: ReactNode;
}

export default function StudentProfileView({
    student,
    backHref,
    backLabel = "Back to students",
    title = "Student Profile",
    actions,
    children,
}: Props) {
    return (
        <main className="min-h-screen">
            <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {backHref && <BackButton href={backHref}>{backLabel}</BackButton>}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-secondary p-2.5 text-primary">
                            <GraduationCap className="h-5 w-5" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                {title}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Student information and academic overview
                            </p>
                        </div>
                    </div>
                    {actions}
                </div>

                <StudentProfileHeader student={student} />
                <StudentProfileDetails student={student} />
                {children}
            </div>
        </main>
    );
}