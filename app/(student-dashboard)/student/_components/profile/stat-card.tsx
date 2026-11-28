import { Card, CardContent } from "@/components/ui/card";


export default function StatCard({ title, value, detail, icon: Icon, color, tint }: {
    title: string; value: string; detail: string; icon: React.ElementType; color: string; tint: string;
}) {
    return (
        <Card className="rounded-2xl border-slate-200/80 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-sm text-slate-500">{title}</p>
                        <p className="mt-3 text-3xl font-bold tracking-tight text-[#17364D]">{value}</p>
                    </div>
                    <div className="rounded-xl p-3" style={{ backgroundColor: tint, color }}><Icon size={22} /></div>
                </div>
                <p className="mt-4 text-xs text-slate-500">{detail}</p>
            </CardContent>
        </Card>
    );
}