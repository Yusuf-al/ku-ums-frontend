import { ArrowUpRight, Megaphone } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/* Demo data: replace with real announcements when the API is ready. */
const announcements = [
    { title: "Mid-term examination routine", detail: "Review the examination schedule published by your discipline.", date: "Oct 15, 2026", color: "#00AEEF" },
    { title: "Faculty research seminar", detail: "Students are welcome to attend the upcoming research seminar.", date: "Oct 12, 2026", color: "#14B8A6" },
];

export default function AnnouncementsCard() {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base text-[#17364D]">Announcements</CardTitle>
                <Megaphone size={19} className="text-[#00AEEF]" />
            </CardHeader>
            <CardContent className="space-y-4">
                {announcements.map((announcement) => (
                    <div key={announcement.title} className="flex gap-3">
                        <div className="mt-1 h-9 w-1 shrink-0 rounded-full" style={{ backgroundColor: announcement.color }} />
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold leading-5 text-[#17364D]">{announcement.title}</p>
                            <p className="mt-2 text-xs leading-5 text-slate-500">{announcement.detail}</p>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                <span className="text-[11px] text-slate-400">{announcement.date}</span>
                                <button aria-label={`View ${announcement.title}`} className="text-slate-400 transition hover:text-[#00AEEF]">
                                    <ArrowUpRight size={17} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}