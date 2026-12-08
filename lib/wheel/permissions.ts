import type { VoicePresence } from "./types";

export function canViewVoiceChannel(
  snapshot: VoicePresence,
  channel: VoicePresence["channels"][number],
  guildId: string,
  userId: string,
  roleIds: string[],
) {
  if (snapshot.ownerId === userId) return true;
  const view = BigInt(1024),
    admin = BigInt(8);
  const roles = new Set([guildId, ...roleIds]);
  let permissions = snapshot.roles
    .filter((role) => roles.has(role.id))
    .reduce((value, role) => value | BigInt(role.permissions), BigInt(0));
  if ((permissions & admin) !== BigInt(0)) return true;
  const everyone = channel.overwrites.find(
    (entry) => entry.type === 0 && entry.id === guildId,
  );
  if (everyone)
    permissions =
      (permissions & ~BigInt(everyone.deny)) | BigInt(everyone.allow);
  let allow = BigInt(0),
    deny = BigInt(0);
  for (const entry of channel.overwrites) {
    if (entry.type === 0 && entry.id !== guildId && roles.has(entry.id)) {
      allow |= BigInt(entry.allow);
      deny |= BigInt(entry.deny);
    }
  }
  permissions = (permissions & ~deny) | allow;
  const member = channel.overwrites.find(
    (entry) => entry.type === 1 && entry.id === userId,
  );
  if (member)
    permissions = (permissions & ~BigInt(member.deny)) | BigInt(member.allow);
  return (permissions & view) !== BigInt(0);
}
