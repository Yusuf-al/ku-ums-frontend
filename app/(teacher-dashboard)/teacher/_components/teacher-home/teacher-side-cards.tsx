import { Megaphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AttendanceOverviewCard() {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader>
                <CardTitle className="text-base text-[#17364D]">Attendance Overview</CardTitle>
                <p className="text-xs text-slate-500">Today&apos;s attendance submission</p>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[7px] border-[#E4F7EF] border-t-[#159D78]">
                        <span className="text-xl font-bold text-[#17364D]">1/3</span>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[#17364D]">1 class completed</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">2 classes still require attendance submission.</p>
                    </div>
                </div>
                <div className="mt-4 flex justify-between border-t pt-4 text-xs">
                    <span className="text-slate-500">Completed</span>
                    <span className="font-semibold text-emerald-600">33%</span>
                </div>
            </CardContent>
        </Card>
    );
}

const announcements = [
    { title: "Mid-term examination routine", description: "Review the examination schedule and coordinate with your discipline.", date: "Oct 15, 2026", category: "Academic", color: "#00AEEF" },
    { title: "Faculty research seminar", description: "Faculty members are invited to the upcoming research seminar.", date: "Oct 14, 2026", category: "Faculty", color: "#F58220" },
];

export function AnnouncementsCard() {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base text-[#17364D]">Announcements</CardTitle>
                <Megaphone size={19} className="text-[#00AEEF]" />
            </CardHeader>
            <CardContent className="space-y-4">
                {announcements.map((item) => (
                    <div key={item.title} className="flex gap-3">
                        <div className="mt-1 h-9 w-1 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                        <div>
                            <Badge variant="outline" className="mb-2 text-[10px]">{item.category}</Badge>
                            <p className="text-sm font-semibold leading-5 text-[#17364D]">{item.title}</p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">{item.description}</p>
                            <p className="mt-2 text-[10px] text-slate-400">{item.date}</p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}