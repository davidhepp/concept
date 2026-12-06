import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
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
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return NextResponse.json(
      { error: "Sign in to upload images." },
      { status: 401 },
    );
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  const owner = await db.query(
    `select id from tierlist where id = $1 and author_id = $2`,
    [id, session.user.id],
  );
  if (!owner.rowCount)
    return NextResponse.json(
      { error: "Only the author can upload images." },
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
  // Recheck ownership at the write, in case the tierlist was removed mid-upload.
  const result = await db.query(
    `insert into tierlist_image (id, tierlist_id, data)
    select $1, id, $3 from tierlist where id = $2 and author_id = $4 returning id`,
    [imageId, id, data, session.user.id],
  );
  if (!result.rowCount)
    return NextResponse.json(
      { error: "Tierlist no longer exists." },
      { status: 404 },
    );
  return NextResponse.json({ imageId });
}
