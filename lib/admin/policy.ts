import { z } from "zod";

export const adminQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  field: z.enum(["name", "email"]).default("name"),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
});
export const adminMutationSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("role"),
    userId: z.string().min(1).max(255),
    role: z.enum(["guest", "user", "admin"]),
  }),
  z.object({
    action: z.literal("ban"),
    userId: z.string().min(1).max(255),
    reason: z.string().trim().min(1).max(500),
  }),
  z.object({ action: z.literal("unban"), userId: z.string().min(1).max(255) }),
  z.object({ action: z.literal("revoke"), userId: z.string().min(1).max(255) }),
  z.object({ action: z.literal("delete"), userId: z.string().min(1).max(255) }),
]);
export type AdminMutation = z.infer<typeof adminMutationSchema>;

export function isActiveAdmin(
  user: {
    role?: string | null;
    banned?: boolean | null;
    banExpires?: Date | string | null;
  },
  now = Date.now(),
) {
  const expires = user.banExpires ? new Date(user.banExpires).getTime() : null;
  const banned =
    user.banned &&
    (expires === null || !Number.isFinite(expires) || expires > now);
  return !banned && Boolean(user.role?.split(",").includes("admin"));
}

export class AdminAccessError extends Error {
  status: 400 | 401 | 403;
  constructor(status: 400 | 401 | 403, message: string) {
    super(message);
    this.status = status;
  }
}
