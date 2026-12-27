import { ArrowRight } from "lucide-react";

import { FIELD_RULES, formatFieldValue } from "@/lib/profile.utils";
import type { IProfileChange } from "@/types/profile.types";

/** "Phone   01711...  ->  01999..." for every changed field */
export default function ChangeList({ changes }: { changes: IProfileChange[] }) {
    return (
        <dl className="divide-y divide-border rounded-lg border border-border text-sm">
            {changes.map(({ field, from, to }) => (
                <div key={field} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[140px_1fr] sm:gap-4">
                    <dt className="text-muted-foreground">{FIELD_RULES[field].label}</dt>
                    <dd className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="min-w-0 break-words text-muted-foreground">
                            {formatFieldValue(field, from)}
                        </span>
                        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-label="to" />
                        <span className="min-w-0 break-words font-semibold text-foreground">
                            {formatFieldValue(field, to)}
                        </span>
                    </dd>
                </div>
            ))}
        </dl>
    );
}
