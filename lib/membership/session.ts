import "server-only";
import { auth } from "@/lib/auth";
import { isApprovedUser } from "./policy";
import { syncDiscordMembership } from "./sync";

export async function getCurrentSession(headers: Headers) {
  const options = { headers, query: { disableCookieCache: true, disableRefresh: true } };
  const session = await auth.api.getSession(options);
  if (!session) return null;
  await syncDiscordMembership(session.user.id);
  return auth.api.getSession(options);
}

export async function getApprovedSession(headers: Headers) {
  const session = await getCurrentSession(headers);
  return session && isApprovedUser(session.user) ? session : null;
}
