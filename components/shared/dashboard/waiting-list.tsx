import Link from "next/link";
import { ArrowUpRight, CircleCheck, type LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface WaitingItem {
    title: string;
    detail: string;
    count: number;
    href: string;
    icon: LucideIcon;
}

/** Work that waits for the user. Items without any are left out. */
export default function WaitingList({ title, items }: { title: string; items: WaitingItem[] }) {
    const open = items.filter((item) => item.count > 0);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base text-foreground">{title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {!open.length && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CircleCheck size={17} className="shrink-0 text-emerald-600" />
                        Nothing is waiting for you.
                    </p>
                )}
                {open.map(({ title, detail, count, href, icon: Icon }) => (
                    <Link
                        key={title}
                        href={href}
                        className="group flex items-start gap-3 rounded-xl bg-muted/60 p-3 outline-none transition hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/40"
                    >
                        <span className="rounded-lg bg-card p-2 text-highlight">
                            <Icon size={17} />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-foreground">{title}</span>
                            <span className="mt-1 block text-xs leading-5 text-muted-foreground">{detail}</span>
                        </span>
                        <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold tabular-nums text-accent-foreground">
                            {count.toLocaleString("en-US")}
                        </span>
                        <ArrowUpRight
                            size={16}
                            className="mt-1 shrink-0 text-muted-foreground/70 transition group-hover:text-primary"
                        />
                    </Link>
                ))}
            </CardContent>
        </Card>
    );
}
