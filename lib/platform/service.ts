import "server-only";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/authorization";
import { AdminAccessError, isActiveAdmin } from "@/lib/admin/policy";
import { platformSettingsSchema } from "./schema";
import { getPlatformSettings } from "./repository";

export async function getAdminPlatformSettings(headers: Headers) {
  await requireAdmin(headers);
  return getPlatformSettings();
}

export async function savePlatformSettings(headers: Headers, input: unknown) {
  const actor = await requireAdmin(headers);
  const parsed = platformSettingsSchema.safeParse(input);
  if (!parsed.success) throw new AdminAccessError(400, parsed.error.issues[0]?.message ?? "Check the settings.");
  const settings = parsed.data;
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const user = await client.query('SELECT role,banned,"banExpires" FROM "user" WHERE id=$1 FOR UPDATE', [actor.id]);
    if (!isActiveAdmin(user.rows[0] ?? {})) throw new AdminAccessError(403, "Administrator access is required.");
    const current = await client.query("SELECT version FROM platform_settings WHERE id=true FOR UPDATE");
    if (current.rows[0]?.version !== settings.version) throw new AdminAccessError(400, "Settings changed. Reload the page before saving.");
    await client.query("UPDATE platform_settings SET discord_guild_id=$1,version=version+1,updated_at=clock_timestamp() WHERE id=true", [settings.guildId]);
    await client.query("DELETE FROM platform_role_rule");
    for (const [position, rule] of settings.roles.entries()) {
      await client.query("INSERT INTO platform_role_rule(discord_role_id,label,auto_approve,show_badge,position) VALUES($1,$2,$3,$4,$5)", [rule.roleId,rule.label,rule.autoApprove,rule.showBadge,position]);
    }
    await client.query("COMMIT");
    return { ...settings, version: settings.version + 1 };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}
