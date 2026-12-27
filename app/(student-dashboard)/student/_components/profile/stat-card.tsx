import { Card, CardContent } from "@/components/ui/card";


export default function StatCard({ title, value, detail, icon: Icon, color, tint }: {
    title: string; value: string; detail: string; icon: React.ElementType; color: string; tint: string;
}) {
    return (
        <Card className="gap-0 py-0 hover:shadow-md">
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-sm text-muted-foreground">{title}</p>
                        <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">{value}</p>
                    </div>
                    <div className="rounded-xl p-3" style={{ backgroundColor: tint, color }}><Icon size={22} /></div>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">{detail}</p>
            </CardContent>
        </Card>
    );
}