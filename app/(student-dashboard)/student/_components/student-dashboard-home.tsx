"use client";

import { BookOpen, CalendarDays, ClipboardList, GraduationCap } from "lucide-react";

import { useStudentAssessments, useStudentClassSchedule, useStudentDailyAttendance, useStudentProfile, useStudentRegisterCourses } from "@/hooks/use-student";
import type { IRegisteredCourse } from "@/types/course.types";

import {
  asArray,
  countTodayClasses,
  getActiveAssessments,
  getTodayClasses,
  getZonedNow,
  totalCredits,
} from "@/lib/student-dashboard.utils";
import { classesOnDate, takesPlace } from "@/lib/class-changes";
import type { ClassScheduleItem } from "@/types/schedule.types";
import HeroSkeleton from "./profile/hero-skeleton";
import ProfileHero, { StudentProfile } from "./profile/profile-hero";
import StatCard from "./profile/stat-card";
import DashboardCoursesCard from "./profile/dashboard-courses-card";
import TodaysClassesCard from "./profile/todays-classes-card";
import AssessmentsCard from "./profile/assessments-card";
import LatestAnnouncementsCard from "@/components/shared/announcements/latest-announcements-card";
import { IAverageAttendanceData, IDailyAttendance } from "@/types/attendance.types";
import { useAverageAttendance } from "@/hooks/attendance.hook";
import { buildAttendanceMap } from "@/lib/attendance.utils";
import { useMemo } from "react";
import { IStudentAssessment } from "@/types/assesment.types";


const pad = (value: number) => String(value).padStart(2, "0");

export function StudentDashboardHome() {
  const { data, isPending, isError } = useStudentProfile();
  const { data: coursesData, isPending: isCoursesLoading } = useStudentRegisterCourses();
  const { data: attendanceData, isPending: isAttendanceLoading } = useStudentDailyAttendance();

  const studentProfile = data?.data as StudentProfile | undefined;

  // Everything below is derived from the registered courses on each render.
  const courses = asArray<IRegisteredCourse>(coursesData?.data);
  const now = new Date();

  const attendance = asArray<IDailyAttendance>(attendanceData?.data);

  const { data: averageData } = useAverageAttendance();

  const averageAttendance = averageData?.data as IAverageAttendanceData | undefined;
  const attendanceMap = useMemo(
    () => buildAttendanceMap(averageAttendance?.courses),
    [averageAttendance],
  );

  // The weekly classes as they really are today: cancelled or moved ones included
  const { data: scheduleData } = useStudentClassSchedule();
  const schedules = asArray<ClassScheduleItem>(scheduleData?.data);
  const todaySchedules = classesOnDate(schedules, getZonedNow(now).dateKey).filter(takesPlace);
  const todayCourses = scheduleData
    ? courses.map((course) => ({
        ...course,
        classSchedules: todaySchedules.filter(
          (item) => item.offeredCourse.id === course.id
        ) as unknown as IRegisteredCourse["classSchedules"],
      }))
    : courses;

  const todayClasses = getTodayClasses(todayCourses, attendance, now);
  const remainingClasses = todayClasses.filter((item) => item.status !== "ENDED").length;
  const activeAssessments = getActiveAssessments(courses);
  const todayLabel = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Dhaka" });
  const {
    data: assess,
    // isPending,
    // isError,
    refetch,
  } = useStudentAssessments();

  const assessments: IStudentAssessment[] = assess?.data ?? [];

  return (
    <main className="space-y-7">
      {isPending && <HeroSkeleton />}

      {isError && !isPending && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          We couldn&apos;t load your profile. Please refresh the page or try again later.
        </section>
      )}

      {studentProfile && <ProfileHero profile={studentProfile} />}

      <section>
        <h2 className="mb-4 text-lg font-bold text-foreground">Academic Overview</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Registered Courses" value={pad(courses.length)} detail="Current academic term" icon={BookOpen} color="#00AEEF" tint="#E5F7FD" />
          <StatCard title="Total Credits" value={String(totalCredits(courses))} detail="Across registered courses" icon={GraduationCap} color="#7C6CE0" tint="#F0EDFF" />
          <StatCard title="Classes Today" value={pad(countTodayClasses(todayCourses, now))} detail={`${remainingClasses} still to come`} icon={CalendarDays} color="#159D78" tint="#E4F7EF" />
          <StatCard title="Active Assessments" value={pad(activeAssessments.length)} detail="Planned or in progress" icon={ClipboardList} color="#F58220" tint="#FFF0E2" />
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <TodaysClassesCard
            classes={todayClasses}
            dayLabel={todayLabel}
            isLoading={isCoursesLoading || isAttendanceLoading}
            attendanceMap={attendanceMap}
          />
          <DashboardCoursesCard
            courses={courses.slice(0, 3)}
            totalCount={courses.length}
            isLoading={isCoursesLoading}
            attendanceMap={attendanceMap}
          />
          <AssessmentsCard assessments={assessments} isLoading={isCoursesLoading} />
        </div>

        <div className="space-y-6">
          <LatestAnnouncementsCard href="/student/dashboard/announcements" />
        </div>
      </div>

      <footer className="flex flex-col justify-between gap-3 border-t border-border py-5 text-xs text-muted-foreground/70 sm:flex-row sm:items-center">
        <p>© {new Date().getFullYear()} Khulna University · Student Portal</p>
        <div className="flex flex-wrap gap-4">
          <span>Academic Services</span>
          <span>Help &amp; Support</span>
          <span>Privacy</span>
        </div>
      </footer>
    </main>
  );
}