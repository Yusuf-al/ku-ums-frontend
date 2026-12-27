"use client";

import { AlertTriangle, CheckCircle2, Lock, TrendingUp, Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export interface ResultStats {
    total: number;
    finalized: number;
    ready: number; // can be finalized now
    incomplete: number; // missing final exam mark or section
    missingSection: number; // ready, but a section has no mark and counts as 0
    averageTotal: number;
    passRate: number; // 0-100
}

export default function ResultSummaryCards({ stats }: { stats: ResultStats }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
                icon={<Users className="h-5 w-5" />}
                tone="bg-secondary text-primary"
                label="Registered students"
                value={String(stats.total)}
            />
            <StatCard
                icon={<CheckCircle2 className="h-5 w-5" />}
                tone="bg-emerald-50 text-emerald-700"
                label="Ready to finalize"
                value={String(stats.ready)}
            />
            <StatCard
                icon={<AlertTriangle className="h-5 w-5" />}
                tone="bg-amber-50 text-amber-700"
                label="Incomplete"
                value={String(stats.incomplete)}
            />
            <StatCard
                icon={<Lock className="h-5 w-5" />}
                tone="bg-muted text-muted-foreground"
                label="Finalized"
                value={String(stats.finalized)}
            />
            <StatCard
                icon={<TrendingUp className="h-5 w-5" />}
                tone="bg-violet-50 text-violet-700"
                label="Avg. total · Pass rate"
                value={`${stats.averageTotal.toFixed(1)} · ${stats.passRate.toFixed(0)}%`}
            />
        </div>
    );
}

function StatCard({
    icon,
    tone,
    label,
    value,
}: {
    icon: React.ReactNode;
    tone: string;
    label: string;
    value: string;
}) {
    return (
        <Card className="gap-0 py-0">
            <CardContent className="flex items-center gap-3 p-4">
                <div className={`rounded-xl p-2.5 ${tone}`}>{icon}</div>
                <div className="min-w-0">
                    <p className="truncate text-xs text-muted-foreground">{label}</p>
                    <p className="mt-0.5 text-lg font-bold text-foreground">{value}</p>
                </div>
            </CardContent>
        </Card>
    );
}