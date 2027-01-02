import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/assesment.utils";

/** The profile picture, or the initials when there is none or it does not load */
export default function StudentAvatar({ name, image }: { name: string; image?: string | null }) {
    return (
        <Avatar className="size-10">
            <AvatarImage src={image || undefined} alt="" />
            <AvatarFallback className="bg-secondary text-xs font-bold text-primary">
                {getInitials(name)}
            </AvatarFallback>
        </Avatar>
    );
}
