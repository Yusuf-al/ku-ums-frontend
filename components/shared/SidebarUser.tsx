"use client";

import LogoutButton from "@/components/shared/logOut";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUserProfile } from "@/hooks/user.hook";
import { getInitials } from "@/lib/assesment.utils";
import { formatStatus } from "@/lib/formatStatus";
import { ICurrentUser } from "@/types/user.types";

/** Bottom of every sidebar: who is logged in, and the logout button */
export default function SidebarUser() {
    const { data, isPending } = useUserProfile();
    const user = data?.data as ICurrentUser | undefined;

    // The super admin has no discipline
    const discipline = (user?.student ?? user?.teacher ?? user?.staffProfile)?.discipline?.name;

    return (
        <div className="space-y-3 p-4">
            {isPending && <div className="h-20 animate-pulse rounded-xl bg-muted" />}

            {user && (
                <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
                    <div className="relative shrink-0">
                        <Avatar className="size-11">
                            <AvatarImage
                                key={user.profileImage}
                                src={user.profileImage ?? undefined}
                                alt={user.name}
                            />
                            <AvatarFallback className="bg-secondary font-semibold text-primary">
                                {getInitials(user.name)}
                            </AvatarFallback>
                        </Avatar>
                        {/* online indicator */}
                        <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground" title={user.name}>
                            {user.name}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-primary">
                            {formatStatus(user.role)}
                        </p>
                        {user.uid && (
                            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">ID: {user.uid}</p>
                        )}
                        {discipline && (
                            <p
                                className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-muted-foreground"
                                title={discipline}
                            >
                                {discipline}
                            </p>
                        )}
                    </div>
                </div>
            )}

            <LogoutButton variant="danger" className="w-full" />
        </div>
    );
}
