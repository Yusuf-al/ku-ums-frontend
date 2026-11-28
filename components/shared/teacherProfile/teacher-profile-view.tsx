import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";

import { Button } from "@/components/ui/button";

import TeacherProfileHeader from "./teacher-profile-header";
import TeacherProfileDetails from "./teacher-profile-details";
import type { TeacherProfile } from "./teacher-profile.types";

interface Props {
    teacher: TeacherProfile;
    backHref?: string;
    backLabel?: string;
}

export default function TeacherProfileView({
    teacher,
    backHref,
    backLabel = "Back to teachers",
}: Props) {
    return (
        <main className="min-h-screen bg-slate-50/70">
            <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-cyan-100 p-2.5 text-cyan-800">
                            <GraduationCap className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Teacher Profile
                            </h2>
                            <p className="text-sm text-slate-500">
                                Teacher information and professional overview
                            </p>
                        </div>
                    </div>

                    {backHref && (
                        <Button variant="outline" className="rounded-lg">
                            <Link href={backHref}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                {backLabel}
                            </Link>
                        </Button>
                    )}
                </div>

                <TeacherProfileHeader teacher={teacher} />
                <TeacherProfileDetails teacher={teacher} />
            </div>
        </main>
    );
}