import "server-only";
import { db } from "@/lib/db";
import { getApprovedSession } from "@/lib/membership/session";
import { getPlatformSettings } from "@/lib/platform/repository";
import { syncDiscordMembership } from "@/lib/membership/sync";
import { canViewVoiceChannel } from "./permissions";
import type { VoicePresence, WheelChannel } from "./types";

export class WheelAccessError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function getWheelVoiceChannels(
  headers: Headers,
): Promise<{ channels: WheelChannel[]; updatedAt: string }> {
  const session = await getApprovedSession(headers);
  if (!session)
    throw new WheelAccessError(
      403,
      "An approved account is required to use Discord members.",
    );
  // Channel membership is sensitive: refresh role membership for every import/list request.
  await syncDiscordMembership(session.user.id, true);
  const settings = await getPlatformSettings();
  const { rows } = await db.query(
    `SELECT m.role_ids,a."accountId" AS discord_id
    FROM discord_membership m JOIN account a ON a."userId"=m.user_id AND a."providerId"='discord'
    WHERE m.user_id=$1 AND m.guild_id=$2 AND m.verified AND m.is_member AND m.settings_version=$3
    AND m.checked_at > now()-interval '5 minutes' ORDER BY a.id LIMIT 1`,
    [session.user.id, settings.guildId, settings.version],
  );
  if (!rows[0])
    throw new WheelAccessError(
      403,
      "Sign in to Discord again to verify membership in this server.",
    );
  const presence = await db.query(
    `SELECT p.snapshot,p.updated_at FROM voice_presence p
    JOIN voice_tracker t ON t.guild_id=p.guild_id WHERE p.guild_id=$1 AND t.connected
    AND t.last_seen_at > now()-interval '60 seconds' AND p.updated_at > now()-interval '60 seconds'`,
    [settings.guildId],
  );
  if (!presence.rows[0])
    throw new WheelAccessError(
      503,
      "Live voice channels are unavailable. Try refreshing in a moment.",
    );
  const snapshot = presence.rows[0].snapshot as VoicePresence;
  const channels = snapshot.channels
    .filter(
      (channel) =>
        channel.members.length > 0 &&
        canViewVoiceChannel(
          snapshot,
          channel,
          settings.guildId,
          rows[0].discord_id,
          rows[0].role_ids,
        ),
    )
    .map((channel) => ({
      id: channel.id,
      name: channel.name,
      members: channel.members.map((member) => ({
        id: member.id,
        label: member.name,
        avatar: member.avatar,
      })),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { channels, updatedAt: presence.rows[0].updated_at.toISOString() };
}
