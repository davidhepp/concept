import { adminAc, userAc } from "better-auth/plugins/admin/access";

export const membershipRoles = { guest: userAc, user: userAc, admin: adminAc };
