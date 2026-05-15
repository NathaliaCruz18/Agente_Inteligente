import type { Member } from "@/modules/settings/features/members/types";

export function getFullName(member: Member) {
  const first = member.user?.first_name ?? "";
  const last = member.user?.last_name ?? "";
  return [first, last].filter(Boolean).join(" ").trim() || "Sin nombre";
}

export function getInitials(member: Member) {
  const first = member.user?.first_name?.trim().slice(0, 1) ?? "";
  const last = member.user?.last_name?.trim().slice(0, 1) ?? "";
  return (first + last).toUpperCase() || "?";
}
