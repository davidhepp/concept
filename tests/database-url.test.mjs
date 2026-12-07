import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "pg";
import { databaseUrl } from "../lib/database-url.ts";

for (const mode of ["prefer", "require", "verify-ca"]) {
  test(`makes sslmode=${mode} explicitly verify-full without disabling verification`, () => {
    const original = `postgresql://test:password@example.invalid:5432/concept?sslmode=${mode}&application_name=concept`;
    const value = databaseUrl(original);
    const url = new URL(value);
    assert.equal(url.searchParams.get("sslmode"), "verify-full");
    assert.equal(url.searchParams.get("application_name"), "concept");
    assert.equal(url.username, "test");
    assert.notEqual(
      new Client({ connectionString: value }).connectionParameters.ssl
        .rejectUnauthorized,
      false,
    );
  });
}
test("preserves explicit modes, compatibility choices, and local non-SSL URLs", () => {
  for (const suffix of [
    "",
    "?sslmode=verify-full",
    "?sslmode=disable",
    "?sslmode=require&uselibpqcompat=true",
  ]) {
    const original = `postgresql://localhost/concept${suffix}`;
    assert.equal(databaseUrl(original), original);
  }
  assert.equal(databaseUrl(undefined), undefined);
});
