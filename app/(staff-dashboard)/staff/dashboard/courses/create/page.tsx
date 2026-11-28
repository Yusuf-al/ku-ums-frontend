import CreateCourseForm from "../../../_components/courses/create-course-form";



export default function CreateCoursePage() {
    return (
        <div className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Create New Course
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Add a course and assign it to an academic discipline.
                </p>
            </div>

            <div className="rounded-xl border bg-card p-5 shadow-sm md:p-7">
                <CreateCourseForm />
            </div>
        </div>
    );
}
