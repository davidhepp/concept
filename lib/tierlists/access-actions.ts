"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requestEditAccess, reviewEditAccess } from "./access";

export async function requestEditAccessAction(id: unknown) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in to request edit access." };
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return { error: "Tierlist not found." };
  if (!(await requestEditAccess(parsed.data, session.user.id)))
    return { error: "Unable to request edit access." };
  revalidatePath(`/dashboard/${parsed.data}`);
  return { success: true };
}

export async function reviewEditAccessAction(
  id: unknown,
  userId: unknown,
  status: unknown,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in to manage access." };
  const parsed = z
    .object({
      id: z.uuid(),
      userId: z.string().min(1).max(255),
      status: z.enum(["approved", "denied"]),
    })
    .safeParse({ id, userId, status });
  if (!parsed.success) return { error: "Invalid access request." };
  const input = parsed.data;
  if (
    !(await reviewEditAccess(
      input.id,
      session.user.id,
      input.userId,
      input.status,
    ))
  )
    return { error: "Only the owner or an admin can manage edit access." };
  revalidatePath(`/dashboard/${input.id}`);
  return { success: true };
}
