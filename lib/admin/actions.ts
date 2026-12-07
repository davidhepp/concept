"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { APIError } from "better-auth/api";
import { AdminAccessError } from "./policy";
import { mutateAdminUser } from "./service";

export async function manageUserAction(input: unknown) {
  try {
    await mutateAdminUser(await headers(), input);
    revalidatePath("/admin/users");
    revalidatePath("/tierlists");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    if (error instanceof AdminAccessError) return { error: error.message };
    if (error instanceof APIError && [401, 403].includes(error.statusCode))
      return {
        error:
          "Administrator access is required. Sign in again if your session has expired.",
      };
    if (error instanceof APIError && error.statusCode === 404)
      return { error: "This user no longer exists." };
    return { error: "Unable to update the user. Refresh and try again." };
  }
}
