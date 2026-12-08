import "server-only";
import { db } from "@/lib/db";
import type { PlatformSettings, PlatformRoleRule } from "./types";

export async function getPlatformSettings(): Promise<PlatformSettings> {
  // One statement gives a consistent configuration snapshot during concurrent saves.
  const { rows } = await db.query(`SELECT s.discord_guild_id AS "guildId", s.version,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('roleId',r.discord_role_id,'label',r.label,
      'autoApprove',r.auto_approve,'showBadge',r.show_badge) ORDER BY r.position,r.discord_role_id)
      FROM platform_role_rule r),'[]'::jsonb) AS roles
    FROM platform_settings s WHERE s.id=true`);
  if (!rows[0]) throw new Error("Platform settings have not been initialized.");
  return { guildId: rows[0].guildId, version: rows[0].version, roles: rows[0].roles as PlatformRoleRule[] };
}
