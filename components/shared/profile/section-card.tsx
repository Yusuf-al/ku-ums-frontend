import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

interface Props {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
}

export default function SectionCard({ icon: Icon, title, description, action, children }: Props) {
    return (
        <Card className="gap-0 py-0">
            <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-secondary p-2.5 text-primary">
                            <Icon className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="font-bold text-foreground">{title}</h2>
                            {description && (
                                <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
                            )}
                        </div>
                    </div>
                    {action}
                </div>
                {children}
            </CardContent>
        </Card>
    );
}
