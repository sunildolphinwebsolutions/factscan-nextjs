"use client";

import { useState } from "react";
import { FamilyMember, HealthProfileType } from "./basketTypes";

interface FamilySelectorBarProps {
  members: FamilyMember[];
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  onAddMember: (member: Omit<FamilyMember, "id">) => void;
}

const PROFILE_LABELS: Record<HealthProfileType, { label: string; avatar: string }> = {
  general: { label: "General wellness", avatar: "🙂" },
  kid: { label: "Kid", avatar: "🧒" },
  diabetes: { label: "Diabetes-conscious", avatar: "🩺" },
  bp: { label: "BP-conscious", avatar: "💧" },
  weight: { label: "Weight management", avatar: "⚖️" },
};

export default function FamilySelectorBar({
  members,
  selectedMemberId,
  onSelectMember,
  onAddMember,
}: FamilySelectorBarProps) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newProfile, setNewProfile] = useState<HealthProfileType>("general");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddMember({
      name: trimmed,
      avatar: PROFILE_LABELS[newProfile].avatar,
      subtitle: PROFILE_LABELS[newProfile].label,
      profile: newProfile,
    });
    setNewName("");
    setNewProfile("general");
    setAdding(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[17px] font-bold text-[#4A5E52]">
          Shopping for
        </span>

        {members.map((member) => {
          const isActive = member.id === selectedMemberId;
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectMember(member.id)}
              aria-pressed={isActive}
              className={`flex min-h-[58px] items-center gap-2.5 rounded-2xl border py-[6px] pl-[8px] pr-[14px] text-left transition ${
                isActive
                  ? "border-[#007A37] bg-[#FFF9F2] shadow-2xs"
                  : "border-[#DCE5DF] bg-white hover:border-[#00A859]"
              }`}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FEF5C8] text-sm"
                aria-hidden="true"
              >
                {member.avatar}
              </span>
              <span className="leading-tight">
                <span className="block text-xs font-bold text-[#14261B]">
                  {member.name}
                </span>
                <span className="block text-[10.5px] font-medium text-[#6B7280]">
                  {member.subtitle}
                </span>
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setAdding((prev) => !prev)}
          className="rounded-full border border-[#007A37]/40 bg-white px-4 py-2 text-xs font-bold text-[#007A37] transition hover:bg-[#E8F5EC]"
        >
          {adding ? "Cancel" : "+ Add member"}
        </button>
      </div>

      {adding && (
        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#DCE5DF] bg-[#FAFBF9] p-3"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Member name (e.g. Dadi)"
            className="min-w-[170px] flex-1 rounded-xl border border-[#DCE5DF] bg-white px-3 py-2 text-xs font-medium text-[#14261B] outline-none focus:border-[#007A37]"
          />
          <select
            value={newProfile}
            onChange={(e) => setNewProfile(e.target.value as HealthProfileType)}
            className="rounded-xl border border-[#DCE5DF] bg-white px-3 py-2 text-xs font-semibold text-[#14261B] outline-none focus:border-[#007A37]"
          >
            <option value="general">General wellness</option>
            <option value="kid">Kid</option>
            <option value="diabetes">Diabetes-conscious</option>
            <option value="bp">BP-conscious</option>
            <option value="weight">Weight management</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#007A37] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#00662E]"
          >
            Save
          </button>
        </form>
      )}
    </div>
  );
}

