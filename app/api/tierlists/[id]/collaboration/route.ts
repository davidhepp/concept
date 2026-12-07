import { NextResponse } from "next/server";
import { z } from "zod";
import { getApprovedSession } from "@/lib/membership/session";
import { getTierlist } from "@/lib/tierlists/repository";
import { getTierlistAccess } from "@/lib/tierlists/access";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  const tierlist = await getTierlist(id);
  if (!tierlist)
    return NextResponse.json(
      { error: "Tierlist no longer exists." },
      { status: 404 },
    );
  const session = await getApprovedSession(request.headers);
  const access = await getTierlistAccess(id, session?.user.id);
  return NextResponse.json(
    { tierlist, access },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
