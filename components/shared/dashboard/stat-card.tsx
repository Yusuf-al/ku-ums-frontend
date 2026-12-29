import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
    title: string;
    value: number;
    detail: string;
    icon: LucideIcon;
    color: string;
    tint: string;
}

export default function StatCard({ title, value, detail, icon: Icon, color, tint }: StatCardProps) {
    return (
        <Card className="gap-0 py-0">
            <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-xs font-medium text-muted-foreground">{title}</p>
                        <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                            {value.toLocaleString("en-US")}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                    </div>
                    <div className="rounded-xl p-3" style={{ color, backgroundColor: tint }}>
                        <Icon size={22} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
