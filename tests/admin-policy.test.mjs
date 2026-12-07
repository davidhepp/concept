import { test } from "node:test";
import assert from "node:assert/strict";
import { isApprovedUser } from "../lib/membership/policy.ts";

test("member features require an approved, active role", () => {
  for (const role of [undefined, null, "", "guest", "superuser", "notadmin"]) {
    assert.equal(isApprovedUser({ role }), false);
  }
  for (const role of ["user", "admin", "user,admin"]) {
    assert.equal(isApprovedUser({ role }), true);
    assert.equal(isApprovedUser({ role, banned: true }), false);
  }
  assert.equal(isApprovedUser(null), false);
  assert.equal(isApprovedUser({ role: "user", banned: true, banExpires: new Date(500) }, 1000), true);
});
import {
  isActiveAdmin,
  adminMutationSchema,
  adminQuerySchema,
} from "../lib/admin/policy.ts";

test("only an active exact admin role is accepted", () => {
  assert.equal(isActiveAdmin({ role: "admin" }), true);
  assert.equal(isActiveAdmin({ role: "user,admin" }), true);
  for (const role of [
    undefined,
    null,
    "user",
    "notadmin",
    "superadmin",
    "admin-extra",
  ])
    assert.equal(isActiveAdmin({ role }), false);
  assert.equal(isActiveAdmin({ role: "admin", banned: true }), false);
  assert.equal(
    isActiveAdmin({ role: "admin", banned: true, banExpires: "invalid" }),
    false,
  );
  assert.equal(
    isActiveAdmin(
      { role: "admin", banned: true, banExpires: new Date(2000) },
      1000,
    ),
    false,
  );
  assert.equal(
    isActiveAdmin(
      { role: "admin", banned: true, banExpires: new Date(500) },
      1000,
    ),
    true,
  );
});
test("management input only allows known actions and roles", () => {
  assert.equal(
    adminMutationSchema.safeParse({
      action: "role",
      userId: "user",
      role: "admin",
    }).success,
    true,
  );
  assert.equal(
    adminMutationSchema.safeParse({
      action: "role",
      userId: "user",
      role: "owner",
    }).success,
    false,
  );
  assert.equal(
    adminMutationSchema.safeParse({
      action: "ban",
      userId: "user",
      reason: " ",
    }).success,
    false,
  );
  assert.equal(
    adminMutationSchema.safeParse({
      action: "ban",
      userId: "user",
      reason: "x".repeat(501),
    }).success,
    false,
  );
  assert.equal(
    adminMutationSchema.safeParse({ action: "impersonate", userId: "user" })
      .success,
    false,
  );
  assert.equal(
    adminMutationSchema.safeParse({ action: "delete", userId: "" }).success,
    false,
  );
});
test("search pagination and fields are bounded", () => {
  assert.deepEqual(adminQuerySchema.parse({}), {
    q: "",
    field: "name",
    page: 1,
  });
  for (const value of [
    { page: 0 },
    { page: 100001 },
    { field: "password" },
    { q: "x".repeat(101) },
  ])
    assert.equal(adminQuerySchema.safeParse(value).success, false);
});
