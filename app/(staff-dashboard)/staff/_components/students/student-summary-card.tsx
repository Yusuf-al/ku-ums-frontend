import { type ComponentType } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface SummaryCardProps {
    title: string;
    value: number;
    detail: string;
    icon: ComponentType<{ size?: number; className?: string }>;
    color: string;
    tint: string;
    footer?: string;
    loading?: boolean;
}

export default function SummaryCard({
    title,
    value,
    detail,
    icon: Icon,
    color,
    tint,
    footer,
    loading = false,
}: SummaryCardProps) {
    return (
        // `py-0 gap-0` removes the vertical padding/gap some Card versions add by default,
        // so the spacing is controlled only by CardContent below.
        <Card className="group relative gap-0 overflow-hidden border border-slate-200/70 bg-white py-0 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300/80 hover:shadow-[0_12px_28px_-12px_rgba(23,54,77,0.18)]">
            {/* Accent line */}
            <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] opacity-80"
                style={{
                    background: `linear-gradient(90deg, ${color}, transparent 85%)`,
                }}
            />

            {/* Soft decorative glow */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-60 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                style={{ backgroundColor: tint }}
            />

            <CardContent className="relative px-4 py-3.5 sm:px-5 sm:py-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                            {title}
                        </p>

                        {loading ? (
                            <div className="mt-2 h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
                        ) : (
                            <p className="mt-1.5 text-[30px] font-semibold leading-none tracking-tight text-[#17364D] tabular-nums">
                                {value.toLocaleString()}
                            </p>
                        )}
                    </div>

                    <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105"
                        style={{
                            backgroundColor: tint,
                            color,
                            // ring colour derived from the accent colour
                            boxShadow: `inset 0 0 0 1px ${color}22`,
                        }}
                    >
                        <Icon size={20} />
                    </div>
                </div>

                <p className="mt-2.5 text-[13px] leading-5 text-slate-500">
                    {detail}
                </p>

                {footer && (
                    <div className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2.5">
                        <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                        />
                        {loading ? (
                            <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                        ) : (
                            <p
                                className="text-xs font-medium"
                                style={{ color }}
                            >
                                {footer}
                            </p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}