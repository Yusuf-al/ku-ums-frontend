import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

export interface QuickLink {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
    color: string;
    tint: string;
}

export default function QuickLinks({ links }: { links: QuickLink[] }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {links.map(({ title, description, href, icon: Icon, color, tint }) => (
                <Link
                    key={href}
                    href={href}
                    className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/50 hover:shadow"
                >
                    <span className="rounded-xl p-3" style={{ backgroundColor: tint, color }}>
                        <Icon size={21} />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground">{title}</span>
                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span>
                    </span>
                    <ArrowUpRight
                        size={17}
                        className="text-muted-foreground/70 transition group-hover:text-primary"
                    />
                </Link>
            ))}
        </div>
    );
}
