"use client";

import Link from "next/link";
import { ArrowUpRight, Megaphone } from "lucide-react";

import ButtonLink from "@/components/shared/ButtonLink";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAnnouncementFeed } from "@/hooks/announcement.hook";
import { getAudience } from "@/lib/announcement.utils";
import { formatDay } from "@/lib/formateDate";

/** The newest three on a dashboard. `href` is the portal's announcements page. */
export default function LatestAnnouncementsCard({ href }: { href: string }) {
    const { data, isPending, error } = useAnnouncementFeed({ limit: 3 });

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base text-foreground">Announcements</CardTitle>
                <Megaphone size={19} className="text-primary" />
            </CardHeader>
            <CardContent className="space-y-4">
                {isPending &&
                    [0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />)}
                {error && (
                    <p className="text-sm text-muted-foreground">The announcements could not be loaded.</p>
                )}
                {data && !data.data.length && (
                    <p className="text-sm text-muted-foreground">There are no announcements yet.</p>
                )}

                {data?.data.map((announcement) => (
                    <Link
                        key={announcement.id}
                        href={`${href}?id=${announcement.id}`}
                        className="group flex gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                    >
                        <span className="mt-1 h-9 w-1 shrink-0 rounded-full bg-brand" />
                        <span className="min-w-0 flex-1">
                            <span className="block text-sm leading-5 font-semibold text-foreground group-hover:text-primary">
                                {announcement.title}
                            </span>
                            <span className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                                {announcement.excerpt}
                            </span>
                            <span className="mt-1 block text-[11px] text-muted-foreground">
                                {getAudience(announcement)} · {formatDay(announcement.publishedAt ?? "")}
                            </span>
                        </span>
                    </Link>
                ))}

                <ButtonLink href={href} variant="outline" className="w-full">
                    View all <ArrowUpRight />
                </ButtonLink>
            </CardContent>
        </Card>
    );
}
