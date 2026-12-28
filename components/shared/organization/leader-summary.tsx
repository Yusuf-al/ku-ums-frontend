import { UserRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDesignation } from "@/lib/formatDesignation";
import type { ILeader } from "@/types/organization.types";

interface Props {
    /** null = nobody is appointed */
    leader: ILeader | null;
    title: "Dean" | "Discipline Head";
    /** Profile pages show the discipline and office as well */
    detailed?: boolean;
}

/** The dean or head of a school or discipline, or a neutral "vacant" */
export default function LeaderSummary({ leader, title, detailed = false }: Props) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <Avatar className={detailed ? "size-16" : "size-10"}>
                <AvatarImage src={leader?.profileImage ?? undefined} alt="" />
                <AvatarFallback className="bg-muted text-muted-foreground">
                    <UserRound className={detailed ? "size-7" : "size-5"} />
                </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
                {leader ? (
                    <>
                        <p className="font-semibold text-foreground">{leader.name}</p>
                        <p className="text-xs text-muted-foreground">
                            {[title, formatDesignation(leader.designation ?? undefined)].filter(Boolean).join(", ")}
                        </p>
                        {detailed && (
                            <p className="mt-1 text-xs text-muted-foreground">
                                {[leader.discipline, leader.officeLocation].filter(Boolean).join(" · ")}
                            </p>
                        )}
                    </>
                ) : (
                    <>
                        <p className="font-medium text-muted-foreground">Vacant</p>
                        <p className="text-xs text-muted-foreground">
                            {detailed ? `No ${title.toLowerCase()} has been appointed yet.` : title}
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}
