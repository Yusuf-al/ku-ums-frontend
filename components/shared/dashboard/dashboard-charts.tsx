"use client";

import type { ReactNode } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    LabelList,
    Line,
    LineChart,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

/** A chart with a title, or a text in its place while there is nothing to show */
export function ChartCard({
    title,
    description,
    emptyText,
    isEmpty,
    children,
}: {
    title: string;
    description: string;
    emptyText: string;
    isEmpty: boolean;
    children: ReactNode;
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base text-foreground">{title}</CardTitle>
                <p className="text-xs text-muted-foreground">{description}</p>
            </CardHeader>
            <CardContent>
                {isEmpty ? (
                    <p className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
                        {emptyText}
                    </p>
                ) : (
                    children
                )}
            </CardContent>
        </Card>
    );
}

// ---------- Pie ----------

/** Dark enough for white cards and light enough for dark mode */
export const PIE_COLORS = {
    good: "#159d78",
    warning: "#d98a00",
    bad: "#dc2626",
    none: "#7b8b99",
};

export interface PieSlice {
    key: string;
    label: string;
    value: number;
    color: string;
}

/** The list names every slice with its number, so nobody has to rely on the colors */
export function StatusPie({ slices }: { slices: PieSlice[] }) {
    const total = slices.reduce((sum, { value }) => sum + value, 0);
    const config: ChartConfig = Object.fromEntries(slices.map(({ key, label }) => [key, { label }]));
    const data = slices.filter(({ value }) => value > 0).map(({ color, ...slice }) => ({ ...slice, fill: color }));

    return (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
            <ChartContainer config={config} className="aspect-square h-48 shrink-0">
                <PieChart accessibilityLayer>
                    <ChartTooltip content={<ChartTooltipContent nameKey="key" hideLabel />} />
                    <Pie
                        data={data}
                        dataKey="value"
                        nameKey="key"
                        outerRadius="95%"
                        stroke="var(--card)"
                        strokeWidth={data.length > 1 ? 2 : 0}
                    />
                </PieChart>
            </ChartContainer>
            <ul className="w-full space-y-3 text-sm">
                {slices.map(({ key, label, value, color }) => (
                    <li key={key} className="flex items-center gap-2.5">
                        <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ backgroundColor: color }} />
                        <span className="flex-1 text-muted-foreground">{label}</span>
                        <span className="font-semibold tabular-nums text-foreground">
                            {value.toLocaleString("en-US")}
                        </span>
                        <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                            {formatShare(value, total)}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

const formatShare = (value: number, total: number) => {
    const share = total ? (value / total) * 100 : 0;
    return share > 0 && share < 1 ? "<1%" : `${Math.round(share)}%`;
};

// ---------- Bars per discipline ----------

export interface DisciplineBar {
    id: string;
    name: string;
    value: number;
}

const ROW_HEIGHT = 36;
const axisTick = { fill: "var(--muted-foreground)" };

/** "Mathematics Discipline" -> "Mathematics". Long names wrap. */
const shortName = (name: string) => name.replace(/\s+discipline$/i, "");

/** One horizontal bar per discipline. A long list scrolls: half a row shows that there is more. */
export function DisciplineBars({
    bars,
    label,
    max,
    unit = "",
}: {
    bars: DisciplineBar[];
    label: string;
    max?: number;
    unit?: string;
}) {
    const nameOf = new Map(bars.map(({ id, name }) => [id, name]));

    return (
        <div className="max-h-[380px] overflow-y-auto">
            <ChartContainer
                config={{ value: { label, color: "var(--primary)" } }}
                className="aspect-auto w-full"
                style={{ height: bars.length * ROW_HEIGHT + 8 }}
            >
                <BarChart accessibilityLayer data={bars} layout="vertical" margin={{ left: 0, right: 48 }}>
                    <XAxis type="number" hide domain={[0, max ?? "dataMax"]} />
                    <YAxis
                        type="category"
                        dataKey="id"
                        width={170}
                        tick={axisTick}
                        tickLine={false}
                        axisLine={false}
                        interval={0}
                        tickFormatter={(id: string) => shortName(nameOf.get(id) ?? "")}
                    />
                    <ChartTooltip
                        content={
                            <ChartTooltipContent
                                hideIndicator
                                labelFormatter={(_, payload) => payload[0]?.payload.name}
                            />
                        }
                    />
                    <Bar dataKey="value" fill="var(--color-value)" radius={[0, 4, 4, 0]} maxBarSize={20}>
                        <LabelList
                            dataKey="value"
                            position="right"
                            className="fill-foreground font-medium"
                            formatter={(value) => `${Number(value).toLocaleString("en-US")}${unit}`}
                        />
                    </Bar>
                </BarChart>
            </ChartContainer>
        </div>
    );
}

// ---------- GPA line ----------

export interface GpaPoint {
    id: string;
    label: string;
    gpa: number;
}

export function GpaLine({ points }: { points: GpaPoint[] }) {
    const pointOf = new Map(points.map((point) => [point.id, point]));

    return (
        <ChartContainer
            config={{ gpa: { label: "Average GPA", color: "var(--primary)" } }}
            className="aspect-auto h-64 w-full"
        >
            <LineChart accessibilityLayer data={points} margin={{ top: 24, right: 32, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="id"
                    tick={axisTick}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    padding={{ left: 32, right: 32 }}
                    tickFormatter={(id: string) => pointOf.get(id)?.label ?? ""}
                />
                <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} width={28} tick={axisTick} tickLine={false} axisLine={false} />
                <ChartTooltip
                    content={
                        <ChartTooltipContent
                            labelFormatter={(_, payload) => payload[0]?.payload.label}
                        />
                    }
                />
                <Line
                    dataKey="gpa"
                    type="linear"
                    stroke="var(--color-gpa)"
                    strokeWidth={2}
                    dot={{ r: 4, fill: "var(--color-gpa)", stroke: "var(--card)", strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                >
                    <LabelList
                        dataKey="gpa"
                        position="top"
                        offset={10}
                        className="fill-foreground font-medium"
                        formatter={(value) => Number(value).toFixed(2)}
                    />
                </Line>
            </LineChart>
        </ChartContainer>
    );
}
