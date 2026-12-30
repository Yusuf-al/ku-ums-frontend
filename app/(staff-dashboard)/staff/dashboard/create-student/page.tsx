
import CreateStudentWizard from "../../_components/create-student/create-student-wizard";
import BackButton from "@/components/shared/BackButton";


export default function CreateStudentPage() {


    return (
        <main>
            <div className="space-y-6">
                <BackButton href="/staff/dashboard">Back to dashboard</BackButton>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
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