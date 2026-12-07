"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { tierlistInputSchema } from "./board";
import {
  createTierlist,
  deleteTierlist,
  saveCollaborativeTierlist,
} from "./repository";

export async function createTierlistAction(title: unknown) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in to create a tierlist." };
  const parsed = z
    .string()
    .trim()
    .min(1, "Enter a title.")
    .max(100)
    .safeParse(title);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const id = await createTierlist(session.user.id, parsed.data);
  revalidatePath("/tierlists");
  return { id };
}

export async function saveTierlistAction(
  id: unknown,
  input: unknown,
  base?: unknown,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in to save changes." };
  const parsedId = z.uuid().safeParse(id);
  const parsed = tierlistInputSchema.safeParse(input);
  if (!parsedId.success || !parsed.success)
    return { error: "Check the title, rows, and items before saving." };
  const parsedBase =
    base === undefined ? undefined : tierlistInputSchema.safeParse(base);
  if (parsedBase && !parsedBase.success)
    return { error: "Invalid draft. Reload the tierlist before editing." };
  const result = await saveCollaborativeTierlist(
    parsedId.data,
    session.user.id,
    parsed.data,
    parsedBase?.data,
  );
  if ("error" in result) return result;
  revalidatePath("/tierlists");
  revalidatePath(`/tierlists/${parsedId.data}`);
  return { tierlist: result.tierlist };
}

export async function deleteTierlistAction(id: unknown) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Sign in to delete a tierlist." };
  const parsedId = z.uuid().safeParse(id);
  if (!parsedId.success) return { error: "Tierlist not found." };
  const deleted = await deleteTierlist(parsedId.data, session.user.id);
  if (!deleted)
    return { error: "Only the author or an admin can delete this tierlist." };
  revalidatePath("/tierlists");
  revalidatePath(`/tierlists/${parsedId.data}`);
  return { success: true };
}
