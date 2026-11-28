import AuthGuard from "@/components/shared/AuthGuard";
import { TeacherDashboardHome } from "../_components/teacher-dashboard-home";
import RoleGuard from "@/components/shared/RoleGuard";


export default function TeacherDashboardPage() {
    return <AuthGuard>
        <RoleGuard roles={["TEACHER"]}>
            <TeacherDashboardHome />
        </RoleGuard>
    </AuthGuard>
}





// "use client";

// import { useState } from "react";
// import {
//     LayoutDashboard,
//     BookOpen,
//     CalendarDays,
//     ClipboardCheck,
//     FileCheck,
//     Users,
//     GraduationCap,
//     Bell,
//     Settings,
//     CircleHelp,
//     Menu,
//     Search,
//     ChevronRight,
//     Clock,
//     MapPin,
//     ArrowUpRight,
//     MoreHorizontal,
//     Plus,
//     CheckCircle2,
//     AlertCircle,
//     CalendarClock,
//     Megaphone,
//     TrendingUp,
//     X,
//     FileText,
//     UserCheck,
//     BookMarked,
// } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { Separator } from "@/components/ui/separator";

// const navigation = [
//     { label: "Dashboard", icon: LayoutDashboard },
//     { label: "My Courses", icon: BookOpen },
//     { label: "Class Schedule", icon: CalendarDays },
//     { label: "Attendance", icon: ClipboardCheck },
//     { label: "Assessments & Grades", icon: FileCheck },
//     { label: "My Students", icon: Users },
// ];

// const stats = [
//     {
//         title: "Assigned Courses",
//         value: "04",
//         detail: "Current academic term",
//         icon: BookOpen,
//         color: "#00AEEF",
//         tint: "#E5F7FD",
//     },
//     {
//         title: "Total Students",
//         value: "128",
//         detail: "Across all your courses",
//         icon: Users,
//         color: "#F58220",
//         tint: "#FFF0E2",
//     },
//     {
//         title: "Attendance Pending",
//         value: "02",
//         detail: "Classes awaiting submission",
//         icon: ClipboardCheck,
//         color: "#159D78",
//         tint: "#E4F7EF",
//     },
//     {
//         title: "Pending Assessments",
//         value: "36",
//         detail: "Submissions to review",
//         icon: FileCheck,
//         color: "#7C6CE0",
//         tint: "#F0EDFF",
//     },
// ];

// const courses = [
//     {
//         code: "CSE 3201",
//         name: "Software Engineering",
//         students: 42,
//         section: "Section A",
//         completed: 78,
//         color: "#00AEEF",
//     },
//     {
//         code: "CSE 3203",
//         name: "Database Management Systems",
//         students: 38,
//         section: "Section A",
//         completed: 64,
//         color: "#F58220",
//     },
//     {
//         code: "CSE 3205",
//         name: "Computer Networks",
//         students: 28,
//         section: "Section B",
//         completed: 82,
//         color: "#14B8A6",
//     },
//     {
//         code: "CSE 3207",
//         name: "Artificial Intelligence",
//         students: 20,
//         section: "Section A",
//         completed: 51,
//         color: "#7C6CE0",
//     },
// ];

// const schedule = [
//     {
//         time: "09:00 AM",
//         end: "10:30 AM",
//         code: "CSE 3201",
//         title: "Software Engineering",
//         room: "Academic Building A · 302",
//         type: "Lecture",
//         color: "#00AEEF",
//     },
//     {
//         time: "11:00 AM",
//         end: "12:30 PM",
//         code: "CSE 3203",
//         title: "Database Management Systems",
//         room: "Academic Building B · 204",
//         type: "Lecture",
//         color: "#F58220",
//     },
//     {
//         time: "02:00 PM",
//         end: "03:30 PM",
//         code: "CSE 3205",
//         title: "Computer Networks Lab",
//         room: "Computer Lab · 01",
//         type: "Lab",
//         color: "#14B8A6",
//     },
// ];

// const tasks = [
//     {
//         title: "Software Engineering CT",
//         course: "CSE 3201 · Section A",
//         pending: 18,
//         deadline: "Oct 18, 2026",
//         type: "Continuous Assessment",
//     },
//     {
//         title: "Database Lab Reports",
//         course: "CSE 3203 · Section A",
//         pending: 12,
//         deadline: "Oct 20, 2026",
//         type: "Lab Assessment",
//     },
//     {
//         title: "Network Assignment",
//         course: "CSE 3205 · Section B",
//         pending: 6,
//         deadline: "Oct 21, 2026",
//         type: "Assignment",
//     },
// ];

// const announcements = [
//     {
//         title: "Mid-term examination routine",
//         description:
//             "Review the examination schedule and coordinate with your discipline.",
//         date: "Oct 15, 2026",
//         category: "Academic",
//         color: "#00AEEF",
//     },
//     {
//         title: "Faculty research seminar",
//         description:
//             "Faculty members are invited to the upcoming research seminar.",
//         date: "Oct 14, 2026",
//         category: "Faculty",
//         color: "#F58220",
//     },
// ];

// function UniversityBrand() {
//     return (
//         <div className="flex items-center gap-3 px-5 py-5">
//             <img
//                 src="https://upload.wikimedia.org/wikipedia/en/1/13/Khulna_University_Logo.svg"
//                 alt="Khulna University"
//                 className="h-12 w-10 object-contain"
//             />
//             <div>
//                 <p className="text-sm font-bold text-[#123B59]">
//                     Khulna University
//                 </p>
//                 <p className="mt-1 text-[10px] text-slate-500">
//                     Teacher Portal
//                 </p>
//             </div>
//         </div>
//     );
// }

// function Sidebar({
//     open,
//     close,
//     activePage,
//     setActivePage,
// }: {
//     open: boolean;
//     close: () => void;
//     activePage: string;
//     setActivePage: (page: string) => void;
// }) {
//     const links = [
//         ...navigation,
//         { label: "Announcements", icon: Megaphone },
//         { label: "Settings", icon: Settings },
//     ];

//     return (
//         <>
//             {open && (
//                 <button
//                     aria-label="Close sidebar"
//                     onClick={close}
//                     className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
//                 />
//             )}

//             <aside
//                 className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
//                     }`}
//             >
//                 <UniversityBrand />

//                 <div className="px-5 pb-3 pt-5">
//                     <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
//                         Teaching workspace
//                     </p>
//                 </div>

//                 <nav className="flex-1 space-y-1 px-3">
//                     {links.map(({ label, icon: Icon }) => {
//                         const active = activePage === label;

//                         return (
//                             <button
//                                 key={label}
//                                 onClick={() => {
//                                     setActivePage(label);
//                                     close();
//                                 }}
//                                 className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active
//                                     ? "bg-[#E8F7FD] font-semibold text-[#007FAE]"
//                                     : "text-slate-600 hover:bg-slate-50 hover:text-[#007FAE]"
//                                     }`}
//                             >
//                                 <Icon size={19} />
//                                 <span className="flex-1">{label}</span>
//                                 {active && (
//                                     <span className="h-5 w-1 rounded-full bg-[#00AEEF]" />
//                                 )}
//                             </button>
//                         );
//                     })}

//                     <Separator className="my-4" />

//                     <button
//                         onClick={() => {
//                             setActivePage("Help & Support");
//                             close();
//                         }}
//                         className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"
//                     >
//                         <CircleHelp size={19} />
//                         Help & Support
//                     </button>
//                 </nav>

//                 <div className="m-3 rounded-2xl bg-[#F2F9FC] p-4">
//                     <div className="flex items-center gap-2">
//                         <div className="rounded-lg bg-white p-2 text-[#00AEEF]">
//                             <GraduationCap size={20} />
//                         </div>
//                         <div>
//                             <p className="text-xs font-semibold text-[#123B59]">
//                                 Faculty assistance
//                             </p>
//                             <p className="mt-1 text-[10px] text-slate-500">
//                                 Academic support center
//                             </p>
//                         </div>
//                     </div>
//                     <p className="mt-3 text-xs leading-5 text-slate-500">
//                         Find help with teaching and academic services.
//                     </p>
//                 </div>

//                 <Separator />

//                 <div className="flex items-center gap-3 p-4">
//                     <Avatar>
//                         <AvatarFallback className="bg-[#DFF4FC] font-semibold text-[#007FAE]">
//                             MR
//                         </AvatarFallback>
//                     </Avatar>
//                     <div className="min-w-0 flex-1">
//                         <p className="truncate text-sm font-semibold text-slate-800">
//                             Dr. Mohammad Rahman
//                         </p>
//                         <p className="text-xs text-slate-500">Faculty · CSE</p>
//                     </div>
//                     <MoreHorizontal size={20} className="text-slate-400" />
//                 </div>
//             </aside>
//         </>
//     );
// }

// function StatCard({
//     title,
//     value,
//     detail,
//     icon: Icon,
//     color,
//     tint,
// }: (typeof stats)[number]) {
//     return (
//         <Card className="rounded-2xl border-slate-200/80 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
//             <CardContent className="p-5">
//                 <div className="flex items-start justify-between gap-3">
//                     <div>
//                         <p className="text-sm text-slate-500">{title}</p>
//                         <p className="mt-3 text-3xl font-bold tracking-tight text-[#17364D]">
//                             {value}
//                         </p>
//                     </div>
//                     <div
//                         className="rounded-xl p-3"
//                         style={{ backgroundColor: tint, color }}
//                     >
//                         <Icon size={22} />
//                     </div>
//                 </div>
//                 <p className="mt-4 text-xs text-slate-500">{detail}</p>
//             </CardContent>
//         </Card>
//     );
// }

// function ProgressBar({
//     value,
//     color,
// }: {
//     value: number;
//     color: string;
// }) {
//     return (
//         <div
//             role="img"
//             aria-label={`${value}% syllabus progress`}
//             className="h-2 overflow-hidden rounded-full bg-slate-100"
//         >
//             <div
//                 className="h-full rounded-full"
//                 style={{ width: `${value}%`, backgroundColor: color }}
//             />
//         </div>
//     );
// }

// function DashboardHome() {
//     return (
//         <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
//             {/* Welcome banner */}
//             <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#006D9E] via-[#00AEEF] to-[#32B9E9] p-6 text-white shadow-sm sm:p-8">
//                 <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.09]" />
//                 <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
//                     <div className="max-w-2xl">
//                         <Badge className="border border-white/20 bg-white/15 text-white hover:bg-white/15">
//                             <GraduationCap size={13} className="mr-1" />
//                             Faculty Workspace
//                         </Badge>
//                         <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
//                             Good morning, Dr. Rahman!
//                         </h1>
//                         <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">
//                             Welcome to your teaching dashboard. Manage your courses,
//                             record attendance, review assessments, and monitor student
//                             progress from one place.
//                         </p>
//                         <div className="mt-5 flex flex-wrap gap-2 text-xs">
//                             <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-2">
//                                 CSE Discipline
//                             </span>
//                             <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-2">
//                                 Fall 2026
//                             </span>
//                             <span className="rounded-lg border border-white/20 bg-white/10 px-3 py-2">
//                                 Academic Year 2026
//                             </span>
//                         </div>
//                     </div>
//                     <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:min-w-[190px]">
//                         <div className="rounded-xl bg-white/15 p-3">
//                             <CalendarDays size={25} />
//                         </div>
//                         <div>
//                             <p className="text-xs text-white/75">Today's classes</p>
//                             <p className="mt-1 text-2xl font-bold">03</p>
//                             <p className="text-xs text-white/75">Scheduled sessions</p>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Statistics */}
//             <section>
//                 <div className="mb-4 flex items-center justify-between gap-3">
//                     <h2 className="text-lg font-bold text-[#17364D]">
//                         Teaching Overview
//                     </h2>
//                     <span className="text-xs text-slate-400">Demo data</span>
//                 </div>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
//                     {stats.map((stat) => (
//                         <StatCard key={stat.title} {...stat} />
//                     ))}
//                 </div>
//             </section>

//             <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
//                 <div className="space-y-6 xl:col-span-2">
//                     {/* Course cards */}
//                     <Card className="rounded-2xl border-slate-200/80 shadow-sm">
//                         <CardHeader className="flex flex-row items-center justify-between space-y-0">
//                             <div>
//                                 <CardTitle className="text-lg text-[#17364D]">
//                                     My Courses
//                                 </CardTitle>
//                                 <p className="mt-1 text-xs text-slate-500">
//                                     Courses assigned for the current term
//                                 </p>
//                             </div>
//                             <Button variant="ghost" className="text-xs text-[#008DBF]">
//                                 View all <ChevronRight size={15} className="ml-1" />
//                             </Button>
//                         </CardHeader>
//                         <CardContent className="space-y-5">
//                             {courses.map((course) => (
//                                 <div
//                                     key={course.code}
//                                     className="flex flex-col gap-3 sm:flex-row sm:items-center"
//                                 >
//                                     <div
//                                         className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
//                                         style={{
//                                             color: course.color,
//                                             backgroundColor: `${course.color}18`,
//                                         }}
//                                     >
//                                         <BookOpen size={21} />
//                                     </div>
//                                     <div className="min-w-0 flex-1">
//                                         <div className="flex flex-wrap items-center gap-2">
//                                             <p className="text-sm font-semibold text-[#17364D]">
//                                                 {course.name}
//                                             </p>
//                                             <Badge variant="outline" className="text-[10px]">
//                                                 {course.code}
//                                             </Badge>
//                                         </div>
//                                         <p className="mt-1 text-xs text-slate-500">
//                                             {course.section} · {course.students} students
//                                         </p>
//                                         <div className="mt-3 flex items-center gap-3">
//                                             <ProgressBar
//                                                 value={course.completed}
//                                                 color={course.color}
//                                             />
//                                             <span className="w-10 text-right text-xs text-slate-500">
//                                                 {course.completed}%
//                                             </span>
//                                         </div>
//                                     </div>
//                                     <Button
//                                         variant="outline"
//                                         size="sm"
//                                         className="shrink-0 rounded-lg"
//                                     >
//                                         Manage <ChevronRight size={14} className="ml-1" />
//                                     </Button>
//                                 </div>
//                             ))}
//                         </CardContent>
//                     </Card>

//                     {/* Schedule */}
//                     <Card className="rounded-2xl border-slate-200/80 shadow-sm">
//                         <CardHeader className="flex flex-row items-center justify-between space-y-0">
//                             <div>
//                                 <CardTitle className="text-lg text-[#17364D]">
//                                     Today's Teaching Schedule
//                                 </CardTitle>
//                                 <p className="mt-1 text-xs text-slate-500">
//                                     Your planned classes and lab sessions
//                                 </p>
//                             </div>
//                             <CalendarClock size={20} className="text-[#00AEEF]" />
//                         </CardHeader>
//                         <CardContent className="space-y-4">
//                             {schedule.map((item) => (
//                                 <div
//                                     key={item.code}
//                                     className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
//                                 >
//                                     <div className="min-w-[100px]">
//                                         <p className="text-sm font-semibold text-[#17364D]">
//                                             {item.time}
//                                         </p>
//                                         <p className="mt-1 text-xs text-slate-400">{item.end}</p>
//                                     </div>
//                                     <div
//                                         className="hidden h-11 w-1 rounded-full sm:block"
//                                         style={{ backgroundColor: item.color }}
//                                     />
//                                     <div className="min-w-0 flex-1">
//                                         <p className="text-sm font-semibold text-[#17364D]">
//                                             {item.title}
//                                         </p>
//                                         <p className="mt-1 text-xs text-slate-500">{item.code}</p>
//                                         <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
//                                             <MapPin size={13} /> {item.room}
//                                         </p>
//                                     </div>
//                                     <Badge
//                                         className="w-fit border-0"
//                                         style={{
//                                             color: item.color,
//                                             backgroundColor: `${item.color}18`,
//                                         }}
//                                     >
//                                         {item.type}
//                                     </Badge>
//                                 </div>
//                             ))}
//                         </CardContent>
//                     </Card>

//                     {/* Assessment queue */}
//                     <Card className="rounded-2xl border-slate-200/80 shadow-sm">
//                         <CardHeader className="flex flex-row items-center justify-between space-y-0">
//                             <div>
//                                 <CardTitle className="text-lg text-[#17364D]">
//                                     Assessment Queue
//                                 </CardTitle>
//                                 <p className="mt-1 text-xs text-slate-500">
//                                     Assignments awaiting review
//                                 </p>
//                             </div>
//                             <FileCheck size={20} className="text-[#F58220]" />
//                         </CardHeader>
//                         <CardContent className="space-y-4">
//                             {tasks.map((task) => (
//                                 <div
//                                     key={task.title}
//                                     className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
//                                 >
//                                     <div className="flex items-start gap-3">
//                                         <div className="rounded-lg bg-[#FFF0E2] p-2.5 text-[#F58220]">
//                                             <FileText size={19} />
//                                         </div>
//                                         <div>
//                                             <p className="text-sm font-semibold text-[#17364D]">
//                                                 {task.title}
//                                             </p>
//                                             <p className="mt-1 text-xs text-slate-500">
//                                                 {task.course}
//                                             </p>
//                                             <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
//                                                 <Clock size={13} /> Due {task.deadline}
//                                             </p>
//                                         </div>
//                                     </div>
//                                     <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
//                                         <Badge className="border-0 bg-[#FFF0E2] text-[#B86116] hover:bg-[#FFF0E2]">
//                                             {task.pending} pending
//                                         </Badge>
//                                         <span className="text-[10px] text-slate-400">
//                                             {task.type}
//                                         </span>
//                                     </div>
//                                 </div>
//                             ))}
//                         </CardContent>
//                     </Card>
//                 </div>

//                 {/* Right column */}
//                 <div className="space-y-6">
//                     {/* Quick actions */}
//                     <Card className="rounded-2xl border-slate-200/80 shadow-sm">
//                         <CardHeader>
//                             <CardTitle className="text-base text-[#17364D]">
//                                 Quick Actions
//                             </CardTitle>
//                             <p className="text-xs text-slate-500">
//                                 Frequently used teaching tools
//                             </p>
//                         </CardHeader>
//                         <CardContent className="grid grid-cols-2 gap-3">
//                             {[
//                                 { icon: ClipboardCheck, label: "Take Attendance", color: "#00AEEF", tint: "#E5F7FD" },
//                                 { icon: Plus, label: "Create Assignment", color: "#F58220", tint: "#FFF0E2" },
//                                 { icon: FileCheck, label: "Enter Grades", color: "#7C6CE0", tint: "#F0EDFF" },
//                                 { icon: Users, label: "View Students", color: "#159D78", tint: "#E4F7EF" },
//                             ].map(({ icon: Icon, label, color, tint }) => (
//                                 <button
//                                     key={label}
//                                     className="flex min-h-[105px] flex-col items-start justify-between rounded-xl border border-slate-100 p-3 text-left transition hover:border-[#00AEEF]/40 hover:bg-slate-50"
//                                 >
//                                     <span
//                                         className="rounded-lg p-2"
//                                         style={{ color, backgroundColor: tint }}
//                                     >
//                                         <Icon size={20} />
//                                     </span>
//                                     <span className="text-xs font-semibold text-slate-700">
//                                         {label}
//                                     </span>
//                                 </button>
//                             ))}
//                         </CardContent>
//                     </Card>

//                     {/* Attendance completion */}
//                     <Card className="rounded-2xl border-slate-200/80 shadow-sm">
//                         <CardHeader className="pb-3">
//                             <CardTitle className="text-base text-[#17364D]">
//                                 Attendance Overview
//                             </CardTitle>
//                             <p className="text-xs text-slate-500">
//                                 Today's attendance submission
//                             </p>
//                         </CardHeader>
//                         <CardContent>
//                             <div className="flex items-center gap-4">
//                                 <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[7px] border-[#E4F7EF] border-t-[#159D78]">
//                                     <span className="text-xl font-bold text-[#17364D]">1/3</span>
//                                 </div>
//                                 <div>
//                                     <p className="text-sm font-semibold text-[#17364D]">
//                                         1 class completed
//                                     </p>
//                                     <p className="mt-1 text-xs leading-5 text-slate-500">
//                                         2 classes still require attendance submission.
//                                     </p>
//                                 </div>
//                             </div>
//                             <Separator className="my-4" />
//                             <div className="flex items-center justify-between text-xs">
//                                 <span className="text-slate-500">Completed</span>
//                                 <span className="font-semibold text-emerald-600">33%</span>
//                             </div>
//                         </CardContent>
//                     </Card>

//                     {/* Announcements */}
//                     <Card className="rounded-2xl border-slate-200/80 shadow-sm">
//                         <CardHeader className="flex flex-row items-center justify-between space-y-0">
//                             <CardTitle className="text-base text-[#17364D]">
//                                 Announcements
//                             </CardTitle>
//                             <Megaphone size={19} className="text-[#00AEEF]" />
//                         </CardHeader>
//                         <CardContent className="space-y-4">
//                             {announcements.map((item, index) => (
//                                 <div key={item.title}>
//                                     <div className="flex gap-3">
//                                         <div
//                                             className="mt-1 h-9 w-1 shrink-0 rounded-full"
//                                             style={{ backgroundColor: item.color }}
//                                         />
//                                         <div className="min-w-0">
//                                             <Badge
//                                                 variant="outline"
//                                                 className="mb-2 text-[10px]"
//                                             >
//                                                 {item.category}
//                                             </Badge>
//                                             <p className="text-sm font-semibold leading-5 text-[#17364D]">
//                                                 {item.title}
//                                             </p>
//                                             <p className="mt-1 text-xs leading-5 text-slate-500">
//                                                 {item.description}
//                                             </p>
//                                             <p className="mt-2 text-[10px] text-slate-400">
//                                                 {item.date}
//                                             </p>
//                                         </div>
//                                     </div>
//                                     {index < announcements.length - 1 && (
//                                         <Separator className="mt-4" />
//                                     )}
//                                 </div>
//                             ))}
//                             <Button variant="ghost" className="w-full text-xs text-[#008DBF]">
//                                 View all announcements
//                                 <ArrowUpRight size={14} className="ml-1" />
//                             </Button>
//                         </CardContent>
//                     </Card>

//                     {/* Student performance */}
//                     <Card className="rounded-2xl border-slate-200/80 shadow-sm">
//                         <CardHeader>
//                             <CardTitle className="text-base text-[#17364D]">
//                                 Student Performance
//                             </CardTitle>
//                             <p className="text-xs text-slate-500">
//                                 Sample overview across your courses
//                             </p>
//                         </CardHeader>
//                         <CardContent className="space-y-4">
//                             {[
//                                 { label: "Excellent", value: 24, color: "#159D78" },
//                                 { label: "Satisfactory", value: 62, color: "#00AEEF" },
//                                 { label: "Needs Support", value: 14, color: "#F58220" },
//                             ].map((item) => (
//                                 <div key={item.label}>
//                                     <div className="mb-2 flex justify-between text-xs">
//                                         <span className="text-slate-600">{item.label}</span>
//                                         <span className="font-semibold text-slate-700">
//                                             {item.value}%
//                                         </span>
//                                     </div>
//                                     <ProgressBar value={item.value} color={item.color} />
//                                 </div>
//                             ))}
//                         </CardContent>
//                     </Card>
//                 </div>
//             </div>

//             <footer className="flex flex-col justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row">
//                 <p>© {new Date().getFullYear()} Khulna University · Teacher Portal</p>
//                 <p>Knowledge · Excellence · Progress</p>
//             </footer>
//         </main>
//     );
// }

// export default function TeacherDashboardPage() {
//     const [sidebarOpen, setSidebarOpen] = useState(false);
//     const [activePage, setActivePage] = useState("Dashboard");

//     return (
//         <div className="min-h-screen bg-[#F6F9FC] text-slate-800">
//             <div className="flex min-h-screen">
//                 <Sidebar
//                     open={sidebarOpen}
//                     close={() => setSidebarOpen(false)}
//                     activePage={activePage}
//                     setActivePage={setActivePage}
//                 />

//                 <div className="min-w-0 flex-1">
//                     <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
//                         <div className="flex items-center gap-3">
//                             <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 aria-label="Open navigation"
//                                 className="lg:hidden"
//                                 onClick={() => setSidebarOpen(true)}
//                             >
//                                 <Menu size={21} />
//                             </Button>
//                             <div>
//                                 <p className="text-xs text-slate-500">
//                                     Teacher Portal / {activePage}
//                                 </p>
//                                 <p className="mt-1 text-sm font-semibold text-[#123B59]">
//                                     {activePage}
//                                 </p>
//                             </div>
//                         </div>

//                         <div className="flex items-center gap-3 sm:gap-4">
//                             <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
//                                 <Search size={16} className="text-slate-400" />
//                                 <span className="text-xs text-slate-400">
//                                     Search courses, students...
//                                 </span>
//                             </div>
//                             <button
//                                 aria-label="Notifications"
//                                 className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600"
//                             >
//                                 <Bell size={19} />
//                                 <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#F58220] ring-2 ring-white" />
//                             </button>
//                             <Avatar className="h-9 w-9">
//                                 <AvatarFallback className="bg-[#DFF4FC] text-xs font-semibold text-[#007FAE]">
//                                     MR
//                                 </AvatarFallback>
//                             </Avatar>
//                         </div>
//                     </header>

//                     {activePage === "Dashboard" ? (
//                         <DashboardHome />
//                     ) : (
//                         <main className="mx-auto max-w-3xl p-6 sm:p-10">
//                             <Card className="rounded-2xl border-slate-200 bg-white shadow-sm">
//                                 <CardContent className="flex flex-col items-center px-6 py-16 text-center">
//                                     <div className="rounded-2xl bg-[#E5F7FD] p-4 text-[#00AEEF]">
//                                         <BookMarked size={30} />
//                                     </div>
//                                     <h1 className="mt-5 text-xl font-bold text-[#17364D]">
//                                         {activePage}
//                                     </h1>
//                                     <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
//                                         This section is a placeholder for the future teacher
//                                         module. The dashboard currently uses demo data and
//                                         does not submit or modify academic records.
//                                     </p>
//                                     <Button
//                                         onClick={() => setActivePage("Dashboard")}
//                                         className="mt-5 bg-[#00AEEF] text-white hover:bg-[#0098D1]"
//                                     >
//                                         Return to Dashboard
//                                     </Button>
//                                 </CardContent>
//                             </Card>
//                         </main>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// }
