"use client";

import { useMemo, useState } from "react";
import { Loader2, Search, ShieldCheck } from "lucide-react";
import { ChatModal } from "./chat-modal";
import { MemberAvatar, RoleBadge } from "./member-avatar";

import type { ChatGroup, ChatMember } from "@/types/chat.types";
import { useAssignModerator, useUpdateGroupPolicy, useUpdateMemberPermission } from "@/hooks/chat.hooks";
import { POLICY_OPTIONS } from "@/lib/chat.constant";

interface ChatSettingsPanelProps {
  open: boolean;
  onClose: () => void;
  group: ChatGroup;
  members: ChatMember[];
}

function Switch({ checked, disabled, busy, label, onChange }: {
  checked: boolean;
  disabled?: boolean;
  busy?: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled || busy}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${checked ? "bg-[#007FAE]" : "bg-slate-300"}`}
    >
      <span className={`absolute left-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""}`}>
        {busy && <Loader2 size={12} className="animate-spin text-[#007FAE]" />}
      </span>
    </button>
  );
}

export function ChatSettingsPanel({ open, onClose, group, members }: ChatSettingsPanelProps) {
  const me = group.myMembership;
  const policy = group.policy?.messagePolicy ?? "ALL_MEMBERS";
  const isAdmin = me.role === "ADMIN";

  const updatePolicy = useUpdateGroupPolicy(group.id);
  const updatePermission = useUpdateMemberPermission(group.id);
  const assignModerator = useAssignModerator(group.id);

  const [query, setQuery] = useState("");
  const [pendingMember, setPendingMember] = useState<string | null>(null);

  const people = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => m.status === "ACTIVE")
      .filter((m) => !q || m.user.name.toLowerCase().includes(q))
      .sort((a, b) => {
        const order = { ADMIN: 0, MODERATOR: 1, MEMBER: 2 } as const;
        return order[a.role] - order[b.role] || a.user.name.localeCompare(b.user.name);
      });
  }, [members, query]);

  const error =
    (updatePolicy.error as Error | null)?.message ??
    (updatePermission.error as Error | null)?.message ??
    (assignModerator.error as Error | null)?.message ??
    null;

  const perMemberActive = policy === "SPECIFIC_STUDENTS";

  return (
    <ChatModal
      open={open}
      onClose={onClose}
      title="Group settings"
      subtitle={group.name}
      widthClass="sm:max-w-lg"
    >
      {/* ------------------------------ policy ------------------------------ */}
      <section className="px-5 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#007FAE]">Who can send messages</h3>
        <div className="mt-3 space-y-2" role="radiogroup" aria-label="Message policy">
          {POLICY_OPTIONS.map((option) => {
            const selected = option.value === policy;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={updatePolicy.isPending}
                onClick={() => !selected && updatePolicy.mutate(option.value)}
                className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition disabled:opacity-60 ${selected ? "border-[#00AEEF] bg-[#E8F7FD]" : "border-slate-200 hover:bg-slate-50"
                  }`}
              >
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-[#007FAE]" : "border-slate-300"}`}>
                  {selected && <span className="h-2 w-2 rounded-full bg-[#007FAE]" />}
                </span>
                <span>
                  <span className={`block text-sm font-semibold ${selected ? "text-[#007FAE]" : "text-slate-800"}`}>{option.label}</span>
                  <span className="block text-xs text-slate-500">{option.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ------------------------------ members ------------------------------ */}
      <section className="border-t border-slate-100 px-5 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#007FAE]">Members · {people.length}</h3>
        {!perMemberActive && (
          <p className="mt-1 text-xs text-slate-500">
            Individual switches apply only when the policy is “Specific students”.
          </p>
        )}

        <div className="relative mt-3">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search members"
            aria-label="Search members"
            className="w-full rounded-xl border border-slate-200 bg-[#F7FBFD] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#00AEEF] focus:ring-2 focus:ring-[#00AEEF]/20"
          />
        </div>

        <ul className="mt-2 divide-y divide-slate-100">
          {people.length === 0 && <li className="py-4 text-center text-sm text-slate-400">No members found.</li>}
          {people.map((member) => {
            const isStudent = member.role === "MEMBER";
            const busy = pendingMember === member.id && (updatePermission.isPending || assignModerator.isPending);
            return (
              <li key={member.id} className="flex items-center gap-3 py-2.5">
                <MemberAvatar user={member.user} className="h-9 w-9" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {member.user.name}{member.id === me.id && <span className="font-normal text-slate-400"> (you)</span>}
                  </p>
                  <RoleBadge role={member.role} />
                </div>

                {isAdmin && isStudent && (
                  <button
                    type="button"
                    disabled={assignModerator.isPending}
                    onClick={() => {
                      setPendingMember(member.id);
                      assignModerator.mutate(member.id);
                    }}
                    title="Make moderator (replaces the current moderator)"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-[#00AEEF] hover:text-[#007FAE] disabled:opacity-50"
                  >
                    <ShieldCheck size={13} /> Moderator
                  </button>
                )}

                {isStudent && (
                  <Switch
                    checked={member.canSendMessage}
                    disabled={!perMemberActive}
                    busy={busy}
                    label={`Allow ${member.user.name} to send messages`}
                    onChange={(next) => {
                      setPendingMember(member.id);
                      updatePermission.mutate({ memberId: member.id, canSendMessage: next });
                    }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {error && (
        <p role="alert" className="border-t border-red-100 bg-red-50 px-5 py-3 text-xs text-red-700">{error}</p>
      )}
    </ChatModal>
  );
}
