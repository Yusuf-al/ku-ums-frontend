"use client"
import Link from "next/link";
import {
  ArrowUpRight,
  Users,
  GraduationCap,
  Megaphone,
  BookOpen,
  ClipboardCheck,
  CalendarDays,
  Clock3,
  Plus,
  FileBarChart2,
  BellRing,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StudentTable } from "./staff-tables";
import type { Announcement, Student, Teacher } from "./types";
import { useStudents } from "@/hooks/use-student";


const announcements: Announcement[] = [
  {
    title: "Semester registration deadline",
    detail:
      "Please ensure course registration records are reviewed before the closing date.",
    date: "Oct 20, 2026",
    category: "Academic",
  },
  {
    title: "Faculty coordination meeting",
    detail:
      "Department representatives are invited to the monthly academic coordination meeting.",
    date: "Oct 22, 2026",
    category: "Event",
  },
  {
    title: "Update staff contact information",
    detail:
      "Staff members should verify their contact details in the university directory.",
    date: "Oct 24, 2026",
    category: "Notice",
  },
];

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  color,
  tint,
  trend,
}: {
  title: string;
  value: string;
  detail: string;
  icon: typeof Users;
  color: string;
  tint: string;
  trend: string;
}) {
  return (
    <Card className="rounded-2xl border-slate-200/80 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">{title}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[#17364D]">
              {value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{detail}</p>
          </div>
          <div
            className="rounded-xl p-3"
            style={{ color, backgroundColor: tint }}
          >
            <Icon size={22} />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] text-emerald-700">
          <span className="font-semibold">{trend}</span>
          <span className="text-slate-400">compared to last term</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function StaffDashboardHome() {

  const { data, isPending, isError } = useStudents(null);

  if (isPending) {
    return <h1>
      Loading.....
    </h1>
  }

  const studentData: Student[] = Array.isArray(data?.data?.data)
    ? data.data.data
    : [];

  return (
    <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#006D9E] via-[#00AEEF] to-[#32B9E9] p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.09]" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <Badge className="border border-white/20 bg-white/15 text-white hover:bg-white/15">
              <Users size={13} className="mr-1" /> Staff Workspace
            </Badge>
            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
              Welcome back, Staff Administrator!
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">
              A clear overview of university people, academic activity, and
              important announcements to help you keep daily operations moving.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              {[
                "Khulna University",
                "Academic Year 2026",
                "Administration Portal",
              ].map((label) => (
                <span
                  key={label}
                  className="rounded-lg border border-white/20 bg-white/10 px-3 py-2"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:min-w-[190px]">
            <div className="rounded-xl bg-white/15 p-3">
              <CalendarDays size={25} />
            </div>
            <div>
              <p className="text-xs text-white/75">Today</p>
              <p className="mt-1 text-lg font-bold">October 17</p>
              <p className="text-xs text-white/75">Saturday · 2026</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#17364D]">
            University Overview
          </h2>
          <span className="text-xs text-slate-400">Illustrative demo data</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Teachers"
            value="248"
            detail="Across all disciplines"
            icon={Users}
            color="#00AEEF"
            tint="#E5F7FD"
            trend="+8"
          />
          <StatCard
            title="Enrolled Students"
            value="6,420"
            detail="Active student records"
            icon={GraduationCap}
            color="#159D78"
            tint="#E4F7EF"
            trend="+4.6%"
          />
          <StatCard
            title="Active Courses"
            value="386"
            detail="Current academic year"
            icon={BookOpen}
            color="#7C6CE0"
            tint="#F0EDFF"
            trend="+12"
          />
          <StatCard
            title="Announcements"
            value="12"
            detail="Published this month"
            icon={Megaphone}
            color="#F58220"
            tint="#FFF0E2"
            trend="+3"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/staff/teachers"
          className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#00AEEF]/50 hover:shadow"
        >
          <span className="rounded-xl bg-[#E5F7FD] p-3 text-[#007FAE]">
            <Users size={21} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#17364D]">
              Manage teachers
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              View faculty directory
            </span>
          </span>
          <ArrowUpRight
            size={17}
            className="text-slate-400 transition group-hover:text-[#007FAE]"
          />
        </Link>
        <Link
          href="/staff/students"
          className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#00AEEF]/50 hover:shadow"
        >
          <span className="rounded-xl bg-[#E4F7EF] p-3 text-[#159D78]">
            <GraduationCap size={21} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#17364D]">
              Manage students
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Review student records
            </span>
          </span>
          <ArrowUpRight
            size={17}
            className="text-slate-400 transition group-hover:text-[#007FAE]"
          />
        </Link>
        <Link
          href="/staff/announcements"
          className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#00AEEF]/50 hover:shadow"
        >
          <span className="rounded-xl bg-[#FFF0E2] p-3 text-[#F58220]">
            <Megaphone size={21} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#17364D]">
              Post announcement
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Share an important update
            </span>
          </span>
          <ArrowUpRight
            size={17}
            className="text-slate-400 transition group-hover:text-[#007FAE]"
          />
        </Link>
        <Link
          href="/staff/attendance"
          className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#00AEEF]/50 hover:shadow"
        >
          <span className="rounded-xl bg-[#F0EDFF] p-3 text-[#7C6CE0]">
            <FileBarChart2 size={21} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#17364D]">
              Attendance reports
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Monitor attendance trends
            </span>
          </span>
          <ArrowUpRight
            size={17}
            className="text-slate-400 transition group-hover:text-[#007FAE]"
          />
        </Link>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <StudentTable students={studentData} />
        </div>
        <div className="space-y-6">
          <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base text-[#17364D]">
                  Recent Announcements
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500">
                  Important university updates
                </p>
              </div>
              <Megaphone size={19} className="text-[#00AEEF]" />
            </CardHeader>
            <CardContent className="space-y-4">
              {announcements.map((item) => (
                <div key={item.title} className="flex gap-3">
                  <div className="mt-1 h-9 w-1 shrink-0 rounded-full bg-[#00AEEF]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold leading-5 text-[#17364D]">
                        {item.title}
                      </p>
                      <Badge variant="outline" className="text-[10px]">
                        {item.category}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {item.detail}
                    </p>
                    <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                      <Clock3 size={12} />
                      {item.date}
                    </div>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                className="w-full rounded-xl border-slate-200 text-[#007FAE]"
              >
                <Link href="/staff/announcements">
                  View all announcements{" "}
                  <ArrowUpRight size={15} className="ml-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base text-[#17364D]">
                Needs Attention
              </CardTitle>
              <p className="text-xs text-slate-500">A few useful follow-ups</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3 rounded-xl bg-[#FFF8EF] p-3">
                <span className="rounded-lg bg-white p-2 text-[#F58220]">
                  <BellRing size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#17364D]">
                    Attendance below 75%
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Review students who may need academic support.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-[#F2F9FC] p-3">
                <span className="rounded-lg bg-white p-2 text-[#007FAE]">
                  <Megaphone size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#17364D]">
                    Upcoming registration deadline
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Make sure the latest notice reaches all departments.
                  </p>
                </div>
              </div>
              <Link
                href="/staff/announcements"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-[#007FAE] transition hover:bg-slate-50"
              >
                <Plus size={15} /> Create an announcement
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <footer className="flex flex-col justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row sm:items-center">
        <p>© {new Date().getFullYear()} Khulna University · Staff Portal</p>
        <div className="flex flex-wrap gap-4">
          <span>Academic Services</span>
          <span>Help &amp; Support</span>
          <span>Privacy</span>
        </div>
      </footer>
    </main>
  );
}