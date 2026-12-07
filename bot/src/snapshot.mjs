// Capture immutable values at event receipt, before any asynchronous database work.
export function voiceMember(state) {
  const member = state.member;
  if (!state.channelId || !member || member.user.bot) return null;
  return {
    userId: member.id,
    displayName: member.displayName,
    avatarUrl: member.displayAvatarURL({ size: 128, extension: "webp" }),
    channelId: state.channelId,
    channelName: state.channel?.name ?? "Voice channel",
  };
}

export function voiceSnapshot(guild) {
  return [...guild.voiceStates.cache.values()].map(voiceMember).filter(Boolean);
}
