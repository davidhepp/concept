import {
  APIError,
  createAuthMiddleware,
  getAuthoritativeSessionFromCtx,
} from "better-auth/api";
import { isActiveAdmin } from "./policy";
import { db } from "@/lib/db";

// Protect the plugin's HTTP endpoints too, so direct API calls cannot bypass the dashboard's policy.
export const adminEndpointGuard = createAuthMiddleware(async (ctx) => {
  if (
    !ctx.path?.startsWith("/admin/") ||
    ctx.path === "/admin/stop-impersonating"
  )
    return;
  const session = await getAuthoritativeSessionFromCtx(ctx);
  if (!session)
    throw new APIError("UNAUTHORIZED", { message: "Sign in to continue." });
  const user = session.user as typeof session.user & {
    role?: string;
    banned?: boolean;
    banExpires?: Date | null;
  };
  const currentSession = session.session as typeof session.session & {
    impersonatedBy?: string | null;
  };
  if (currentSession.impersonatedBy || !isActiveAdmin(user))
    throw new APIError("FORBIDDEN", {
      message: "Administrator access is required.",
    });
  const body = ctx.body as
    | { userId?: string; role?: unknown; data?: { role?: unknown; banned?: boolean } }
    | undefined;
  const changesSelfAccess =
    ["/admin/set-role", "/admin/ban-user", "/admin/remove-user"].includes(
      ctx.path,
    ) ||
    (ctx.path === "/admin/update-user" &&
      (body?.data?.role !== undefined || body?.data?.banned === true));
  if (changesSelfAccess && body?.userId === user.id)
    throw new APIError("BAD_REQUEST", {
      message: "Use another administrator to manage your own account.",
    });
  // An explicit admin revocation must not be silently undone by a Discord rule.
  const requestedRole = ctx.path === "/admin/set-role" ? body?.role : ctx.path === "/admin/update-user" ? body?.data?.role : undefined;
  const roles = typeof requestedRole === "string" ? requestedRole.split(",") : Array.isArray(requestedRole) ? requestedRole : [];
  if (body?.userId && roles.length && roles.every((role) => ["guest", "user", "admin"].includes(String(role)))) {
    await db.query('UPDATE "user" SET auto_approval_disabled=$2 WHERE id=$1', [body.userId, !roles.some((role) => role === "user" || role === "admin")]);
  }
});
