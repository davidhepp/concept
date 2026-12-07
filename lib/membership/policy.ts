export type MembershipUser = {
  role?: string | null;
  banned?: boolean | null;
  banExpires?: Date | string | null;
};

export function isApprovedUser(user: MembershipUser | null | undefined, now = Date.now()) {
  if (!user) return false;
  const expires = user.banExpires ? new Date(user.banExpires).getTime() : null;
  if (user.banned && (expires === null || !Number.isFinite(expires) || expires > now)) return false;
  return Boolean(user.role?.split(",").some((role) => role === "user" || role === "admin"));
}

// Recheck approval in the statement that writes, including for owners and approved editors.
export const approvedActorCondition = `exists (
  select 1 from "user" member where member.id = $2
  and string_to_array(coalesce(member.role, ''), ',') && array['user','admin']::text[]
  and (not coalesce(member.banned, false) or member."banExpires" <= now())
)`;
