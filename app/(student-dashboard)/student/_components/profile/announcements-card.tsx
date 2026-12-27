import { ArrowUpRight, Megaphone } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/* Demo data: replace with real announcements when the API is ready. */
const announcements = [
    { title: "Mid-term examination routine", detail: "Review the examination schedule published by your discipline.", date: "Oct 15, 2026", color: "#00AEEF" },
    { title: "Faculty research seminar", detail: "Students are welcome to attend the upcoming research seminar.", date: "Oct 12, 2026", color: "#14B8A6" },
];

export default function AnnouncementsCard() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base text-foreground">Announcements</CardTitle>
                <Megaphone size={19} className="text-primary" />
            </CardHeader>
            <CardContent className="space-y-4">
                {announcements.map((announcement) => (
                    <div key={announcement.title} className="flex gap-3">
                        <div className="mt-1 h-9 w-1 shrink-0 rounded-full" style={{ backgroundColor: announcement.color }} />
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold leading-5 text-foreground">{announcement.title}</p>
                            <p className="mt-2 text-xs leading-5 text-muted-foreground">{announcement.detail}</p>
                            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                                <span className="text-[11px] text-muted-foreground/70">{announcement.date}</span>
                                <button aria-label={`View ${announcement.title}`} className="text-muted-foreground/70 transition hover:text-primary">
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