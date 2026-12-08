import { z } from "zod";

export const discordIdSchema = z.string().regex(/^\d{17,20}$/, "Enter a valid Discord ID.");
export const platformSettingsSchema = z.object({
  guildId: discordIdSchema,
  version: z.number().int().positive(),
  roles: z.array(z.object({
    roleId: discordIdSchema,
    label: z.string().trim().min(1).max(24),
    autoApprove: z.boolean(),
    showBadge: z.boolean(),
  }).strict()).max(20),
}).strict().refine((value) => new Set(value.roles.map((rule) => rule.roleId)).size === value.roles.length, "Each Discord role can have only one rule.");
