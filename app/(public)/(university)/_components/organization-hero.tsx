import type { ReactNode } from "react";
import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface Props {
    icon: LucideIcon;
    name: string;
    subtitle?: ReactNode;
    badges: ReactNode;
    location: string | null;
    email: string | null;
    phone: string | null;
}

/** The top card, like the one on the user profile pages */
export default function OrganizationHero({
    icon: Icon,
    name,
    subtitle,
    badges,
    location,
    email,
    phone,
}: Props) {
    const contacts: [LucideIcon, string | null, string?][] = [
        [MapPin, location],
        [Mail, email, `mailto:${email}`],
        [Phone, phone, `tel:${phone}`],
    ];

    return (
        <Card className="gap-0 py-0">
            <div className="h-2 bg-hero" />
            <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    <Icon className="size-9" />
                </div>
                <div className="min-w-0">
                    <h1 className="text-xl font-bold text-foreground sm:text-2xl">{name}</h1>
                    {subtitle && <div className="mt-0.5 text-sm text-muted-foreground">{subtitle}</div>}
                    <div className="mt-3 flex flex-wrap gap-2">{badges}</div>
                </div>
                <div className="space-y-2 text-sm empty:hidden sm:ml-auto sm:max-w-72">
                    {contacts.map(
                        ([ContactIcon, text, href]) =>
                            text && (
                                <p key={text} className="flex items-start gap-2">
                                    <ContactIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    {href ? (
                                        <a href={href} className="min-w-0 break-all hover:text-primary hover:underline">
                                            {text}
                                        </a>
                                    ) : (
                                        <span className="min-w-0">{text}</span>
                                    )}
                                </p>
                            ),
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
