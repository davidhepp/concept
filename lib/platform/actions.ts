"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { AdminAccessError } from "@/lib/admin/policy";
import { savePlatformSettings } from "./service";

export async function savePlatformSettingsAction(input: unknown) {
  try {
    const settings = await savePlatformSettings(await headers(), input);
    revalidatePath("/admin/settings");
    revalidatePath("/dashboard");
    return { settings };
  } catch (error) {
    return { error: error instanceof AdminAccessError ? error.message : "Unable to save settings. Please try again." };
  }
}
