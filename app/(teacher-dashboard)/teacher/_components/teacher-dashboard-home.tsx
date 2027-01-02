"use client";

import { useTeacherAssignCourses, useTeacherClassSchedule, useTeacherProfile } from "@/hooks/teacher.hook";
import { TeacherProfile } from "@/components/shared/teacherProfile/teacher-profile.types";
import { ITeacherAssignedCoursesResponse } from "@/types/teacher.types";
import { getTodayName, ITeacherClassScheduleResponse, useNow } from "@/lib/teacher-dashboard.utils";
import { classesInNextDays } from "@/lib/class-changes";
import { TeacherHero } from "./teacher-home/teacher-hero";
import { TeacherStats } from "./teacher-home/teacher-stats";
import { TeacherCoursesCard } from "./teacher-home/teacher-courses-card";
import { TeacherScheduleCard } from "./teacher-home/teacher-schedule-card";
import { TeacherAssessmentQueue } from "./teacher-home/teacher-assessment-queue";
import { TeacherQuickActions } from "./teacher-home/teacher-quick-actions";
import { AttendanceOverviewCard } from "./teacher-home/teacher-side-cards";
import LatestAnnouncementsCard from "@/components/shared/announcements/latest-announcements-card";



export function TeacherDashboardHome() {
  const now = useNow();

  const { data: courseData, isPending: coursesLoading, isError: coursesError, refetch } =
    useTeacherAssignCourses();
  const { data: scheduleData, isPending: scheduleLoading } = useTeacherClassSchedule();
  const { data: profileData, isPending: profileLoading, isError: profileError } =
    useTeacherProfile();

  const courses = (courseData as ITeacherAssignedCoursesResponse | undefined)?.data ?? [];
  const schedules = (scheduleData as ITeacherClassScheduleResponse | undefined)?.data ?? [];
  const profile = profileData?.data as TeacherProfile | undefined;

  const today = getTodayName(now);
  // Without cancelled classes, and with moved ones on their new day
  const comingClasses = classesInNextDays(schedules, now);
  const todayClassCount = comingClasses.filter((s) => s.day === today).length;

  return (
    <main className="space-y-7">
      <TeacherHero
        profile={profile}
        isPending={profileLoading}
        isError={profileError}
        todayClassCount={todayClassCount}
      />

      <TeacherStats courses={courses} weekClassCount={schedules.length} isLoading={coursesLoading || scheduleLoading} />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <TeacherScheduleCard schedules={comingClasses} now={now} isLoading={scheduleLoading} />
          <TeacherCoursesCard courses={courses} isLoading={coursesLoading} isError={coursesError} onRetry={refetch} />
          <TeacherAssessmentQueue courses={courses} isLoading={coursesLoading} />
        </div>

        <div className="space-y-6">
          <TeacherQuickActions courses={courses} onAssessmentChanged={refetch} />
          <AttendanceOverviewCard />
          <LatestAnnouncementsCard href="/teacher/dashboard/announcements" />
        </div>
      </div>

      <footer className="flex flex-col justify-between gap-3 border-t border-border py-5 text-xs text-muted-foreground/70 sm:flex-row">
        <p>© {new Date().getFullYear()} Khulna University · Teacher Portal</p>
        <p>Learn · Lead · Live</p>
      </footer>
    </main>
  );
}