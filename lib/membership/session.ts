import "server-only";
import { auth } from "@/lib/auth";
import { isApprovedUser } from "./policy";

export function getCurrentSession(headers: Headers) {
  return auth.api.getSession({ headers, query: { disableCookieCache: true, disableRefresh: true } });
}

export async function getApprovedSession(headers: Headers) {
  const session = await getCurrentSession(headers);
  return session && isApprovedUser(session.user) ? session : null;
}
