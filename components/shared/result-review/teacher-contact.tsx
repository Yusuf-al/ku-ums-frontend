import { Mail, Phone } from "lucide-react";

import type { IReviewCourse, IReviewStudent } from "@/types/resultReview.types";

interface Props {
    course: IReviewCourse;
    student: IReviewStudent;
}

/** The teachers of a course, with links that start a call or an email about this result */
export default function TeacherContact({ course, student }: Props) {
    const teachers = course.teachers ?? [];

    if (!teachers.length) {
        return <span className="text-xs text-muted-foreground">No teacher assigned</span>;
    }

    const subject = encodeURIComponent(
        `${course.courseCode} result of ${student.name} (${student.studentId})`,
    );

    return (
        <ul className="space-y-2.5 text-xs">
            {teachers.map((teacher) => (
                <li key={teacher.id}>
                    <p className="font-semibold text-foreground">
                        {teacher.name}
                        {teacher.isLeadInstructor && teachers.length > 1 && (
                            <span className="ml-1.5 font-normal text-muted-foreground">Lead</span>
                        )}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                        {teacher.phone && (
                            <a
                                href={`tel:${teacher.phone.replace(/[^\d+]/g, "")}`}
                                className="inline-flex items-center gap-1.5 whitespace-nowrap text-primary underline-offset-2 hover:underline"
                            >
                                <Phone className="size-3.5" />
                                {teacher.phone}
                            </a>
                        )}
                        <a
                            href={`mailto:${teacher.email}?subject=${subject}`}
                            className="inline-flex items-center gap-1.5 break-all text-primary underline-offset-2 hover:underline"
                        >
                            <Mail className="size-3.5 shrink-0" />
                            {teacher.email}
                        </a>
                    </p>
                </li>
            ))}
        </ul>
    );
}
