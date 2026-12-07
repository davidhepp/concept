import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { Pool } from "pg";
import { databaseUrl } from "../lib/database-url.ts";

// Native Node tests resolve the same TypeScript aliases as Next.js.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/"))
      return nextResolve(
        new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href,
        context,
      );
    if (
      context.parentURL?.endsWith(".ts") &&
      specifier.startsWith(".") &&
      !/\.[a-z]+$/.test(specifier)
    ) {
      return nextResolve(
        new URL(`${specifier}.ts`, context.parentURL).href,
        context,
      );
    }
    return nextResolve(specifier, context);
  },
});

test(
  "database enforces author/admin permissions, image ownership, versions, and sorting",
  { skip: !process.env.DATABASE_URL },
  async () => {
    const url = new URL(databaseUrl(process.env.DATABASE_URL));
    url.hostname = url.hostname.replace("-pooler.", ".");
    const pool = new Pool({
      connectionString: url.toString(),
      connectionTimeoutMillis: 10_000,
    });
    const client = await pool.connect();
    globalThis.conceptPool = client;
    try {
      await client.query("begin");
      const {
        createTierlist,
        saveTierlist,
        getTierlist,
        listTierlists,
        deleteTierlist,
        canManageTierlist,
        addTierlistImage,
      } = await import("../lib/tierlists/repository.ts");
      const author = crypto.randomUUID();
      const other = crypto.randomUUID();
      for (const id of [author, other]) {
        await client.query(
          `insert into "user" (id, name, email, role, "emailVerified", "createdAt", "updatedAt") values ($1, 'Temporary test user', $2, 'user', false, now(), now())`,
          [id, `${id}@example.invalid`],
        );
      }
      const { requestEditAccess, reviewEditAccess, getTierlistAccess } =
        await import("../lib/tierlists/access.ts");
      const { canEditTierlist, saveCollaborativeTierlist } =
        await import("../lib/tierlists/repository.ts");
      const shared = await createTierlist(author, "Shared test tierlist");
      const base = await getTierlist(shared);
      await client.query('update "user" set role=$1 where id=$2', ["guest", author]);
      assert.equal(await canManageTierlist(shared, author), false, "a guest owner cannot manage their existing boards");
      assert.equal(await canEditTierlist(shared, author), false);
      assert.equal(await deleteTierlist(shared, author), false);
      assert.equal(await reviewEditAccess(shared, author, other, "approved"), false);
      assert.equal(await addTierlistImage(shared, author, crypto.randomUUID(), Buffer.from("test")), false);
      assert.equal(await saveTierlist(shared, author, { ...base, title: "Guest attempt" }), null);
      await assert.rejects(createTierlist(author, "Guest attempt"), /approved account/);
      await client.query('update "user" set role=$1 where id=$2', ["guest", other]);
      assert.equal(await requestEditAccess(shared, other), false);
      await client.query('update "user" set role=$1 where id=ANY($2::text[])', ["user", [author, other]]);
      assert.equal(await requestEditAccess(shared, other), true);
      assert.equal(
        await requestEditAccess(shared, other),
        true,
        "requesting twice is idempotent",
      );
      assert.equal(
        (await getTierlistAccess(shared, other)).requestStatus,
        "pending",
      );
      assert.equal(
        (await getTierlistAccess(shared, other)).entries.length,
        0,
        "requesters cannot list other users",
      );
      assert.equal((await getTierlistAccess(shared, author)).entries.length, 1);
      assert.equal(
        await canEditTierlist(shared, other),
        false,
        "pending requests grant no privileges",
      );
      assert.equal(
        await addTierlistImage(
          shared,
          other,
          crypto.randomUUID(),
          Buffer.from("test"),
        ),
        false,
      );
      assert.equal(
        await reviewEditAccess(shared, other, other, "approved"),
        false,
        "users cannot approve themselves",
      );
      assert.equal(
        await reviewEditAccess(shared, author, other, "approved"),
        true,
      );
      assert.equal(await requestEditAccess(shared, other), true);
      assert.equal(
        (await getTierlistAccess(shared, other)).requestStatus,
        "approved",
        "repeat requests never demote approved editors",
      );
      assert.equal(await canEditTierlist(shared, other), true);
      assert.equal(await canManageTierlist(shared, other), false);
      assert.equal(
        await deleteTierlist(shared, other),
        false,
        "editors cannot delete tierlists",
      );
      const sharedImage = crypto.randomUUID();
      assert.equal(
        await addTierlistImage(shared, other, sharedImage, Buffer.from("test")),
        true,
      );
      const ownerChange = await saveCollaborativeTierlist(
        shared,
        author,
        { ...base, title: "Owner title" },
        base,
      );
      assert.ok(ownerChange.tierlist);
      const editorChange = await saveCollaborativeTierlist(
        shared,
        other,
        { ...base, description: "Editor description" },
        base,
      );
      assert.equal(
        editorChange.tierlist.title,
        "Owner title",
        "simultaneous independent edits are merged",
      );
      assert.equal(editorChange.tierlist.description, "Editor description");
      const conflict = await saveCollaborativeTierlist(
        shared,
        other,
        { ...base, title: "Conflicting title" },
        base,
      );
      assert.equal(conflict.conflict, true);
      assert.equal((await getTierlist(shared)).title, "Owner title");
      assert.equal(
        await reviewEditAccess(shared, author, other, "denied"),
        true,
      );
      assert.equal(await canEditTierlist(shared, other), false);
      assert.equal(
        await addTierlistImage(
          shared,
          other,
          crypto.randomUUID(),
          Buffer.from("test"),
        ),
        false,
      );
      const revoked = await saveCollaborativeTierlist(
        shared,
        other,
        { ...base, version: 2 },
        base,
      );
      assert.ok(revoked.error, "revoked editors cannot save");
      assert.equal(
        await requestEditAccess(shared, other),
        true,
        "denied users may request again",
      );
      assert.equal(
        (await getTierlistAccess(shared, other)).requestStatus,
        "pending",
      );
      assert.equal(await deleteTierlist(shared, author), true);
      assert.equal(
        (
          await client.query(
            "select 1 from tierlist_edit_access where tierlist_id = $1",
            [shared],
          )
        ).rowCount,
        0,
        "access records cascade on deletion",
      );
      const first = await createTierlist(author, "First test tierlist");
      const second = await createTierlist(other, "Second test tierlist");
      const initial = await getTierlist(first);
      const input = {
        title: "Updated title",
        description: "Saved",
        board: initial.board,
        version: 0,
      };
      assert.equal(
        await saveTierlist(first, other, input),
        null,
        "non-authors cannot update",
      );
      assert.equal((await getTierlist(first)).title, "First test tierlist");
      const foreignImage = crypto.randomUUID();
      await client.query(
        "insert into tierlist_image (id, tierlist_id, data) values ($1, $2, $3)",
        [foreignImage, second, Buffer.from("test")],
      );
      const item = {
        id: crypto.randomUUID(),
        imageId: foreignImage,
        label: "Test",
        rowId: null,
      };
      assert.equal(
        await saveTierlist(first, author, {
          ...input,
          board: { ...input.board, items: [item] },
        }),
        null,
        "images must belong to this tierlist",
      );
      const ownImage = crypto.randomUUID();
      await client.query(
        "insert into tierlist_image (id, tierlist_id, data) values ($1, $2, $3)",
        [ownImage, first, Buffer.from("test")],
      );
      const valid = {
        ...input,
        board: { ...input.board, items: [{ ...item, imageId: ownImage }] },
      };
      assert.equal(await saveTierlist(first, author, valid), 1);
      assert.equal(
        await saveTierlist(first, author, valid),
        null,
        "stale tabs cannot overwrite",
      );
      const saved = await getTierlist(first);
      assert.equal(saved.title, "Updated title");
      assert.equal(saved.board.items[0].imageId, ownImage);
      const ordered = (await listTierlists()).filter((row) =>
        [first, second].includes(row.id),
      );
      assert.deepEqual(
        ordered.map((row) => row.id),
        [first, second],
      );
      assert.equal(await getTierlist(crypto.randomUUID()), null);
      assert.equal(
        await deleteTierlist(first, other),
        false,
        "non-authors cannot delete",
      );
      assert.ok(await getTierlist(first));
      assert.equal(await canManageTierlist(first, other), false);
      assert.equal(
        await addTierlistImage(
          first,
          other,
          crypto.randomUUID(),
          Buffer.from("test"),
        ),
        false,
      );
      await client.query(
        `update "user" set role = 'user,admin' where id = $1`,
        [other],
      );
      assert.equal(
        await canManageTierlist(first, other),
        true,
        "admins can manage other users' tierlists",
      );
      const adminImage = crypto.randomUUID();
      assert.equal(
        await addTierlistImage(first, other, adminImage, Buffer.from("test")),
        true,
        "admins can upload images",
      );
      assert.equal(
        await saveTierlist(first, other, { ...valid, version: 1 }),
        2,
        "admins can edit other users' tierlists",
      );
      assert.equal(
        (await getTierlist(first)).authorId,
        author,
        "admin edits do not transfer authorship",
      );
      assert.equal(
        await saveTierlist(first, other, { ...valid, version: 1 }),
        null,
        "admins still respect concurrent edits",
      );
      await client.query(`update "user" set role = 'user' where id = $1`, [
        other,
      ]);
      assert.equal(
        await canManageTierlist(first, other),
        false,
        "revoking admin removes the override",
      );
      assert.equal(
        await saveTierlist(first, other, { ...valid, version: 2 }),
        null,
      );
      assert.equal(await deleteTierlist(first, other), false);
      assert.equal(
        await addTierlistImage(
          first,
          other,
          crypto.randomUUID(),
          Buffer.from("test"),
        ),
        false,
      );
      await client.query(`update "user" set role = 'admin' where id = $1`, [
        other,
      ]);
      assert.equal(
        await deleteTierlist(first, other),
        true,
        "admins can delete other users' tierlists",
      );
      assert.equal(await getTierlist(first), null);
      assert.equal(
        (
          await client.query(
            "select id from tierlist_image where tierlist_id = $1",
            [first],
          )
        ).rowCount,
        0,
        "deleting a tierlist removes its images",
      );
      assert.ok(await getTierlist(second), "other tierlists are preserved");
      assert.equal(
        await deleteTierlist(first, author),
        false,
        "repeated deletion is safe",
      );
    } finally {
      await client.query("rollback"); // All test users, lists, and images are discarded.
      client.release();
      await pool.end();
      delete globalThis.conceptPool;
    }
  },
);
