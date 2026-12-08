import "server-only";
import { db } from "@/lib/db";
import { getPlatformSettings } from "@/lib/platform/repository";
import { fetchDiscordMemberRoles } from "./discord";

export async function syncDiscordMembership(userId: string, force = false) {
  const settings = await getPlatformSettings();
  const account = await db.query('SELECT id,"accountId" FROM account WHERE "userId"=$1 AND "providerId"=\'discord\' ORDER BY id LIMIT 1', [userId]);
  const discordId: string | null = account.rows[0]?.accountId ?? null;
  if (!discordId) return { discordId, badges: [] as string[] };
  const result = await db.query(`SELECT role_ids,verified,is_member FROM discord_membership WHERE user_id=$1 AND guild_id=$2 AND NOT $4::boolean
    AND settings_version=$3 AND checked_at > now() - CASE WHEN verified THEN interval '5 minutes' ELSE interval '1 minute' END`, [userId,settings.guildId,settings.version,force]);
  let membership: { roles: string[]; isMember: boolean } | null = null;
  if (result.rows[0]) membership = result.rows[0].verified ? { roles: result.rows[0].role_ids, isMember: result.rows[0].is_member } : null;
  else {
    try {
      // Better Auth handles token decryption/refresh. This trusted server call is
      // scoped to the user identified by a session or the session-creation hook.
      const { auth } = await import("@/lib/auth");
      const token = await auth.api.getAccessToken({ body: { accountId: account.rows[0].id, userId } });
      membership = await fetchDiscordMemberRoles(settings.guildId,discordId,token.accessToken);
    } catch { /* Missing consent, expired/revoked tokens, and outages never approve. */ }
  }
  if (!result.rows[0]) {
    await db.query(`INSERT INTO discord_membership(user_id,guild_id,role_ids,verified,settings_version,is_member,checked_at)
      VALUES($1,$2,$3,$4,$5,$6,now()) ON CONFLICT(user_id) DO UPDATE SET guild_id=$2,role_ids=$3,verified=$4,settings_version=$5,is_member=$6,checked_at=now()`, [userId,settings.guildId,membership?.roles ?? [],membership !== null,settings.version,membership?.isMember ?? false]);
  }
  const roles = membership?.isMember ? membership.roles : null;
  if (!roles) return { discordId, badges: [] as string[] };
  const matching = settings.roles.filter((rule) => roles.includes(rule.roleId));
  if (matching.some((rule) => rule.autoApprove)) {
    await db.query(`UPDATE "user" SET role='user',"updatedAt"=now() WHERE id=$1 AND role='guest'
      AND NOT auto_approval_disabled AND (NOT COALESCE(banned,false) OR "banExpires" <= now())
      AND EXISTS(SELECT 1 FROM platform_settings WHERE id=true AND version=$2 AND discord_guild_id=$3)`, [userId,settings.version,settings.guildId]);
  }
  return { discordId, badges: [...new Set(matching.filter((rule) => rule.showBadge).map((rule) => rule.label))] };
}
