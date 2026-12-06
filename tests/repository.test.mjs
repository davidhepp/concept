import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { Pool } from "pg";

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
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 10_000,
    });
    const client = await pool.connect();
    globalThis.tierlistPool = client;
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
          `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") values ($1, 'Temporary test user', $2, false, now(), now())`,
          [id, `${id}@example.invalid`],
        );
      }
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
      delete globalThis.tierlistPool;
    }
  },
);
