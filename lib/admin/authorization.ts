import "server-only";
import { auth } from "@/lib/auth";
import { AdminAccessError, isActiveAdmin } from "./policy";

export async function requireAdmin(requestHeaders: Headers) {
  // Read the authoritative session/user, even if cookie caching is enabled later.
  const session = await auth.api.getSession({
    headers: requestHeaders,
    query: { disableCookieCache: true, disableRefresh: true },
  });
  if (!session) throw new AdminAccessError(401, "Sign in to continue.");
  if (session.session.impersonatedBy || !isActiveAdmin(session.user)) {
    throw new AdminAccessError(403, "Administrator access is required.");
  }
  return { id: session.user.id };
}
