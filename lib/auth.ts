import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { adminEndpointGuard } from "@/lib/admin/auth-hook";
import { db } from "@/lib/db";
import { membershipRoles } from "@/lib/membership/roles";

export const auth = betterAuth({
  database: db,
  plugins: [admin({ defaultRole: "guest", roles: membershipRoles })],
  hooks: { before: adminEndpointGuard },
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
    },
  },
});
