import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AttendanceOverviewCard() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base text-foreground">Attendance Overview</CardTitle>
                <p className="text-xs text-muted-foreground">Today&apos;s attendance submission</p>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[7px] border-emerald-50 border-t-emerald-600">
                        <span className="text-xl font-bold text-foreground">1/3</span>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-foreground">1 class completed</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">2 classes still require attendance submission.</p>
                    </div>
                </div>
                <div className="mt-4 flex justify-between border-t pt-4 text-xs">
                    <span className="text-muted-foreground">Completed</span>
                    <span className="font-semibold text-emerald-600">33%</span>
                </div>
            </CardContent>
        </Card>
    );
}
