export function presenceSnapshot(guild, members) {
  const channels = new Map();
  for (const member of members) {
    const channel = guild.channels.cache.get(member.channelId);
    if (!channel?.isVoiceBased()) continue;
    if (!channels.has(channel.id))
      channels.set(channel.id, {
        id: channel.id,
        name: channel.name,
        overwrites: [...channel.permissionOverwrites.cache.values()].map(
          (overwrite) => ({
            id: overwrite.id,
            type: overwrite.type,
            allow: overwrite.allow.bitfield.toString(),
            deny: overwrite.deny.bitfield.toString(),
          }),
        ),
        members: [],
      });
    channels
      .get(channel.id)
      .members.push({
        id: member.userId,
        name: member.displayName,
        avatar: member.avatarUrl,
      });
  }
  return {
    ownerId: guild.ownerId,
    roles: [...guild.roles.cache.values()].map((role) => ({
      id: role.id,
      permissions: role.permissions.bitfield.toString(),
    })),
    channels: [...channels.values()],
  };
}

export async function savePresence(database, guildId, snapshot, at) {
  await database.query(
    `INSERT INTO voice_presence(guild_id,snapshot,updated_at) VALUES($1,$2,$3)
    ON CONFLICT(guild_id) DO UPDATE SET snapshot=$2,updated_at=$3`,
    [guildId, JSON.stringify(snapshot), at],
  );
}
