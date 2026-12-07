import { NextResponse } from "next/server";
import { z } from "zod";
import { getApprovedSession } from "@/lib/membership/session";
import { addTierlistImage, canEditTierlist } from "@/lib/tierlists/repository";
import { MAX_IMAGE_BYTES, normalizeImage } from "@/lib/tierlists/images";

const MAX_FILE = MAX_IMAGE_BYTES;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  const session = await getApprovedSession(request.headers);
  if (!session)
    return NextResponse.json(
      { error: "An approved account is required to upload images." },
      { status: 401 },
    );
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  const allowed = await canEditTierlist(id, session.user.id);
  if (!allowed)
    return NextResponse.json(
      { error: "You need edit access to upload images." },
      { status: 403 },
    );

  // Bound the multipart body even when Content-Length is absent or inaccurate.
  const reader = request.body?.getReader();
  if (!reader)
    return NextResponse.json({ error: "Choose an image." }, { status: 400 });
  let length = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > MAX_FILE + 1024 * 1024) {
      await reader.cancel();
      return NextResponse.json(
        { error: "Images must be 5 MB or smaller." },
        { status: 413 },
      );
    }
    chunks.push(value);
  }
  let data: Buffer;
  try {
    const form = await new Response(Buffer.concat(chunks), {
      headers: { "content-type": request.headers.get("content-type") ?? "" },
    }).formData();
    const file = form.get("image");
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE) {
      return NextResponse.json(
        { error: "Choose an image up to 5 MB." },
        { status: 400 },
      );
    }
    data = await normalizeImage(Buffer.from(await file.arrayBuffer()));
  } catch {
    return NextResponse.json(
      {
        error: "This image could not be read. Use a PNG, JPEG, or WebP image.",
      },
      { status: 400 },
    );
  }
  const imageId = crypto.randomUUID();
  // Recheck current permissions atomically when storing the image.
  const added = await addTierlistImage(id, session.user.id, imageId, data);
  if (!added)
    return NextResponse.json(
      { error: "Tierlist no longer exists or you no longer have permission." },
      { status: 403 },
    );
  return NextResponse.json({ imageId });
}
