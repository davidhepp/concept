import "server-only";

// null means unknown (outage, missing credentials, rate limit); never grants access.
export async function fetchDiscordMemberRoles(guildId: string, discordId: string, token: string): Promise<{ roles: string[]; isMember: boolean } | null> {
  if (!token || !/^\d{17,20}$/.test(guildId) || !/^\d{17,20}$/.test(discordId)) return null;
  try {
    const response = await fetch(`https://discord.com/api/v10/users/@me/guilds/${guildId}/member`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 404) return { roles: [], isMember: false };
    if (!response.ok) return null;
    const member = await response.json();
    if (member.user?.id !== discordId || !Array.isArray(member.roles) || !member.roles.every((role: unknown) => typeof role === "string" && /^\d{17,20}$/.test(role))) return null;
    return { roles: member.roles, isMember: true };
  } catch { return null; }
}
