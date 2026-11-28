
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import CreateStudentWizard from "../../_components/create-student/create-student-wizard";


export default function CreateStudentPage() {


    return (
        <main className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-5xl space-y-6">
                <Link
                    href="/staff/dashboard"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-cyan-800"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Dashboard
                </Link>

                <div>
                    <p className="text-sm font-medium text-cyan-800">
                        Khulna University · Staff Portal
                    </p>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Create New Student
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Create a user account and student profile in three simple steps.
                    </p>
                </div>

                <CreateStudentWizard />
            </div>
        </main>
    );
}