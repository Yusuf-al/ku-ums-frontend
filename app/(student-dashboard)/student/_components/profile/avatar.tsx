import { getInitials } from "@/lib/assesment.utils";
import { useState } from "react";

export function Avatar({ name, src }: { name: string; src?: string | null }) {
    const [failed, setFailed] = useState(false);
    // The API returns a generic placeholder image for users with no photo; fall back to initials if it fails to load.
    const showImage = !!src && !failed;
    return (
        <div className="relative shrink-0">
            <div className="rounded-full bg-gradient-to-br from-white/70 to-white/10 p-[3px] shadow-lg shadow-black/10">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#E5F7FD] ring-4 ring-white/20 sm:h-28 sm:w-28">
                    {showImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src!} alt={`${name} profile`} className="h-full w-full object-cover" onError={() => setFailed(true)} />
                    ) : (
                        <span className="text-3xl font-bold text-[#006D9E]">{getInitials(name)}</span>
                    )}
                </div>
            </div>
        </div>
    );
}