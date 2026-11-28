
"use client";

import { getInitials } from "@/app/(staff-dashboard)/staff/dashboard/offered-courses/offered-course-utils";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { ROLE_LABEL } from "@/lib/chat.constant";

import type {
  ChatRole,
  ChatUser,
} from "@/types/chat.types";

interface MemberAvatarProps {
  user: ChatUser;
  className?: string;
}

export function MemberAvatar({
  user,
  className = "",
}: MemberAvatarProps) {
  const name = user?.name || "Unknown member";

  return (
    <Avatar className={className}>
      {user?.profileImage && (
        <AvatarImage
          src={user.profileImage}
          alt={name}
        />
      )}

      <AvatarFallback className="bg-[#DFF4FC] text-xs font-semibold text-[#007FAE]">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

const ROLE_STYLE: Record<ChatRole, string> = {
  ADMIN: "bg-[#123B59] text-white",
  MODERATOR: "bg-[#E8F7FD] text-[#007FAE]",
  MEMBER: "bg-slate-100 text-slate-600",
};

export function RoleBadge({ role }: { role: ChatRole }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${ROLE_STYLE[role] ?? ROLE_STYLE.MEMBER
        }`}
    >
      {ROLE_LABEL[role] ?? "Member"}
    </span>
  );
}
