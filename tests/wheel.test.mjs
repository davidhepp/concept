import assert from "node:assert/strict";
import { test } from "node:test";
import {
  randomWheelIndex,
  wheelSpinTarget,
  customWheelEntries,
} from "../lib/wheel/spin.ts";
import { canViewVoiceChannel } from "../lib/wheel/permissions.ts";
import { presenceSnapshot } from "../bot/src/presence.mjs";

test("equal-chance selection rejects the biased remainder and lands inside the selected slice", () => {
  const sequence = [4294967295, 1];
  assert.equal(
    randomWheelIndex(3, () => sequence.shift()),
    1,
  );
  assert.equal(
    sequence.length,
    0,
    "the incomplete remainder is retried rather than assigned to an entry",
  );
  assert.equal(
    randomWheelIndex(1, () => 0),
    0,
  );
  assert.throws(() => randomWheelIndex(0), RangeError);
  assert.throws(() => randomWheelIndex(101), RangeError);
  for (const count of [1, 2, 3, 7, 30, 100]) {
    for (let winner = 0; winner < count; winner++) {
      for (const jitter of [0, 0.5, 0.99999]) {
        const rotation = wheelSpinTarget(123.4, count, winner, jitter);
        const pointerAngle = (360 - (rotation % 360)) % 360;
        assert.equal(Math.floor(pointerAngle / (360 / count)), winner);
        assert.ok(rotation > 123.4 + 5 * 360);
      }
    }
  }
  assert.deepEqual(customWheelEntries(" Alice \n\nBob\r\n Alice"), [
    "Alice",
    "Bob",
    "Alice",
  ]);
});

test("voice-channel visibility follows Discord's everyone, role and member overwrites", () => {
  const snapshot = {
    ownerId: "owner",
    roles: [
      { id: "guild", permissions: "1024" },
      { id: "vip", permissions: "0" },
      { id: "admin", permissions: "8" },
    ],
    channels: [],
  };
  const channel = {
    id: "voice",
    name: "Private",
    members: [],
    overwrites: [
      { id: "guild", type: 0, allow: "0", deny: "1024" },
      { id: "vip", type: 0, allow: "1024", deny: "0" },
    ],
  };
  assert.equal(
    canViewVoiceChannel(snapshot, channel, "guild", "member", []),
    false,
  );
  assert.equal(
    canViewVoiceChannel(snapshot, channel, "guild", "member", ["vip"]),
    true,
  );
  channel.overwrites.push({ id: "member", type: 1, allow: "0", deny: "1024" });
  assert.equal(
    canViewVoiceChannel(snapshot, channel, "guild", "member", ["vip"]),
    false,
  );
  assert.equal(
    canViewVoiceChannel(snapshot, channel, "guild", "member", ["admin"]),
    true,
  );
  assert.equal(
    canViewVoiceChannel(snapshot, channel, "guild", "owner", []),
    true,
  );
});

test("bot presence includes only occupied channels and serializes permission bits", () => {
  const channel = {
    id: "voice",
    name: "General",
    isVoiceBased: () => true,
    permissionOverwrites: { cache: new Map() },
  };
  const guild = {
    ownerId: "owner",
    roles: {
      cache: new Map([
        ["guild", { id: "guild", permissions: { bitfield: BigInt(1024) } }],
      ]),
    },
    channels: {
      cache: new Map([
        ["voice", channel],
        ["empty", { ...channel, id: "empty" }],
      ]),
    },
  };
  const snapshot = presenceSnapshot(guild, [
    {
      userId: "member",
      displayName: "Member",
      avatarUrl: null,
      channelId: "voice",
    },
  ]);
  assert.equal(snapshot.channels.length, 1);
  assert.equal(snapshot.channels[0].members[0].id, "member");
  assert.equal(snapshot.roles[0].permissions, "1024");
  assert.equal(presenceSnapshot(guild, []).channels.length, 0);
});
