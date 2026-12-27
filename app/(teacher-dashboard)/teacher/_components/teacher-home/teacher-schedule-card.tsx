import { ClipboardCheck, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { capitalize, ClassState, colorFor, getClassState, getNextClass, getTodayName, ITeacherScheduleItem, timeToMinutes } from "@/lib/teacher-dashboard.utils";
import ButtonLink from "@/components/shared/ButtonLink";


interface Props {
    schedules: ITeacherScheduleItem[];
    now: Date;
    isLoading: boolean;
}

const STATE_STYLE: Record<ClassState, { label: string; color?: string; bg?: string }> = {
    UPCOMING: { label: "Upcoming" }, // uses the course color
    ONGOING: { label: "Ongoing", color: "#159D78", bg: "#E4F7EF" },
    COMPLETED: { label: "Completed", color: "#64748B", bg: "#F1F5F9" },
};

export function TeacherScheduleCard({ schedules, now, isLoading }: Props) {
    const today = getTodayName(now);

    const todays = schedules
        .filter((s) => s.day === today)
        .sort((a, b) => (timeToMinutes(a.startTime) ?? 0) - (timeToMinutes(b.startTime) ?? 0));
    console.log(schedules)

    const hasRemaining = todays.some(
        (s) => getClassState(s.startTime, s.endTime, now) !== "COMPLETED",
    );
    const next = hasRemaining ? null : getNextClass(schedules, now);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg text-foreground">Today&apos;s Teaching Schedule</CardTitle>
                <p className="text-xs text-muted-foreground">Your planned classes and lab sessions</p>
            </CardHeader>

            <CardContent className="space-y-4">
                {isLoading && <p className="text-sm text-muted-foreground">Loading schedule...</p>}

                {!isLoading && todays.length === 0 && (
                    <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
                        No classes scheduled for today
                    </p>
                )}

                {todays.map((item) => {
                    const state = getClassState(item.startTime, item.endTime, now);
                    const style = STATE_STYLE[state];
                    const courseColor = colorFor(item.offeredCourse.id);
                    const badgeColor = style.color ?? courseColor;
                    const badgeBg = style.bg ?? `${courseColor}18`;
                    const building = item.classroom.academicBuilding?.name;

                    return (
                        <div
                            key={item.id}
                            className={`flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center ${state === "COMPLETED" ? "opacity-60" : ""
                                }`}
                        >
                            <div className="min-w-[100px]">
                                <p className="text-sm font-semibold text-foreground">{item.startTime}</p>
                                <p className="mt-1 text-xs text-muted-foreground/70">{item.endTime}</p>
                            </div>

                            <div className="hidden h-11 w-1 rounded-full sm:block" style={{ backgroundColor: courseColor }} />

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-foreground">{item.offeredCourse.course.title}</p>
                                <p className="mt-1 text-xs text-muted-foreground">{item.offeredCourse.course.courseCode}</p>
                                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <MapPin size={13} />
                                    {building ? `${building} · ` : ""}{item.classroom.roomNo}
                                </p>
                            </div>

                            <Badge className="w-fit gap-1.5 border-0" style={{ color: badgeColor, backgroundColor: badgeBg }}>
                                {state === "ONGOING" && (
                                    <span className="size-1.5 animate-pulse rounded-full" style={{ backgroundColor: badgeColor }} />
                                )}
                                {style.label}
                            </Badge>
                            <ButtonLink
                                href={`/teacher/dashboard/attendance/${item.id}`}
                                size="sm"
                            >
                                <ClipboardCheck />
                                Take attendance
                            </ButtonLink>
                        </div>
                    );
                })}

                {!isLoading && next && (
                    <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                        Next class:{" "}
                        <span className="font-semibold text-foreground">
                            {next.isToday ? "Today" : capitalize(next.day)} · {next.item.startTime}
                        </span>{" "}
                        · {next.item.offeredCourse.course.courseCode}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}