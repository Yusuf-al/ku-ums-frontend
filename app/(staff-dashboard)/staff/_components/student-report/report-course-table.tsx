import { LEVEL_COLORS, type AttendanceLevel } from "@/lib/attendance.utils";
import type { IReportCourse, IReportSection } from "@/types/studentReport.types";

/** "Missed": others in the course have a mark, so for this student it counts as 0 */
const sectionText = ({ marks, isAssessed }: IReportSection) =>
    marks ?? (isAssessed ? <span className="font-semibold text-red-700">Missed</span> : "–");

export default function ReportCourseTable({ courses }: { courses: IReportCourse[] }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[860px] text-sm">
                <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-2.5 font-semibold">Course</th>
                        <th className="px-3 py-2.5 font-semibold">Attendance</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Marks /10</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Section 1 /30</th>
                        <th className="px-3 py-2.5 text-right font-semibold">Section 2 /30</th>
                        <th className="px-3 py-2.5 text-right font-semibold">CT so far /30</th>
                        <th className="px-4 py-2.5 font-semibold">Assessments</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border align-top tabular-nums">
                    {courses.map(({ offeredCourseId, courseCode, title, attendance, assessment }) => (
                        <tr key={offeredCourseId}>
                            <td className="px-4 py-3">
                                <span className="block font-semibold text-foreground">{courseCode}</span>
                                <span className="block text-xs text-muted-foreground">{title}</span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3">
                                {attendance.percentage === null ? (
                                    <span className="text-xs text-muted-foreground">No classes yet</span>
                                ) : (
                                    <>
                                        <Level level={attendance.level}>{attendance.percentage}%</Level>
                                        <span className="ml-2 text-xs text-muted-foreground">
                                            {attendance.attended}/{attendance.totalClasses}
                                        </span>
                                    </>
                                )}
                            </td>
                            <td className="px-3 py-3 text-right">{attendance.marks ?? "–"}</td>
                            {assessment.sections.map((section) => (
                                <td key={section.section} className="px-3 py-3 text-right">
                                    {sectionText(section)}
                                </td>
                            ))}
                            <td className="px-3 py-3 text-right">
                                <Level level={assessment.level}>{assessment.marks ?? "–"}</Level>
                            </td>
                            <td className="px-4 py-3 text-xs leading-5">
                                {!assessment.items.length && (
                                    <span className="text-muted-foreground">No assessment created</span>
                                )}
                                {assessment.items.map((item) => (
                                    <span key={item.componentId} className="block text-muted-foreground">
                                        {item.name}{" "}
                                        <span className={item.selected ? "font-semibold text-foreground" : ""}>
                                            {item.obtained ?? "–"}/{item.maxMarks}
                                        </span>
                                        {item.selected && " · counts"}
                                    </span>
                                ))}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Level({ level, children }: { level: AttendanceLevel | null; children: React.ReactNode }) {
    if (!level) return children;
    const { bg, text } = LEVEL_COLORS[level];

    return <span className={`inline-flex rounded-full px-2 py-0.5 font-semibold ${bg} ${text}`}>{children}</span>;
}
