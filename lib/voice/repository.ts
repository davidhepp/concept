import "server-only";
import { db } from "@/lib/db";
import { activityQuery } from "./queries.mjs";
import type { VoiceOverview } from "./types";
import { voicePeriods, type VoicePeriod } from "./period";
import { getPlatformSettings } from "@/lib/platform/repository";

export async function getVoiceOverview(viewerId: string, period: VoicePeriod = "month"): Promise<VoiceOverview> {
  const { guildId } = await getPlatformSettings();
  const [activity, status] = await Promise.all([
    db.query(activityQuery, [guildId, viewerId, voicePeriods[period].days]),
    db.query(
      "SELECT connected AND last_seen_at > now() - interval '90 seconds' AS connected, last_seen_at FROM voice_tracker WHERE guild_id=$1",
      [guildId],
    ),
  ]);
  const tracker = status.rows[0];
  const users = activity.rows.map((row) => ({
      userId: row.user_id,
      name: row.display_name,
      avatar: row.avatar_url,
      seconds: Number(row.seconds),
      sessions: Number(row.sessions),
      online: Boolean(tracker?.connected && row.online),
      accountUserId: row.account_user_id ?? null,
      rank: row.rank,
    }));
  return {
    period,
    users: users.filter((user) => user.rank <= 20),
    you: users.find((user) => user.accountUserId === viewerId) ?? null,
    totalSeconds: Number(activity.rows[0]?.total_seconds ?? 0),
    participants: activity.rows[0]?.participants ?? 0,
    online: tracker?.connected ? activity.rows[0]?.online_count ?? 0 : 0,
    connected: Boolean(tracker?.connected),
    lastSeen: tracker?.last_seen_at?.toISOString() ?? null,
  };
}
