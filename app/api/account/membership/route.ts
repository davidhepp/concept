import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/membership/session";
import { syncDiscordMembership } from "@/lib/membership/sync";

export async function GET(request: Request) {
  const session = await getCurrentSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  const membership = await syncDiscordMembership(session.user.id);
  return NextResponse.json({ ...membership, role: session.user.role }, { headers: { "Cache-Control": "private, no-store" } });
}
