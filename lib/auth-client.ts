import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { membershipRoles } from "@/lib/membership/roles";

export const authClient = createAuthClient({
  plugins: [adminClient({ roles: membershipRoles })],
  sessionOptions: { refetchInterval: 30, refetchOnWindowFocus: true },
});
