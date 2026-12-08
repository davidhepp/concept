import { Client, Events, GatewayIntentBits } from "discord.js";
import pg from "pg";
import { VoiceStore } from "./store.mjs";
import { voiceMember, voiceSnapshot } from "./snapshot.mjs";
import { presenceSnapshot, savePresence } from "./presence.mjs";

let guildId;
if (!process.env.DISCORD_BOT_TOKEN || !process.env.DATABASE_URL) {
  throw new Error("Set DISCORD_BOT_TOKEN and DATABASE_URL.");
}
const url = new URL(process.env.DATABASE_URL);
if (["prefer", "require", "verify-ca"].includes(url.searchParams.get("sslmode"))) {
  url.searchParams.set("sslmode", "verify-full");
}
if (url.hostname.includes("-pooler.")) throw new Error("The bot requires a direct database connection for its singleton lock.");
const database = new pg.Client({ connectionString: url.toString(), connectionTimeoutMillis: 15_000, query_timeout: 20_000, keepAlive: true });
const discord = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates] });
const excludedUsers = new Set((process.env.EXCLUDED_DISCORD_USER_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean));
let store;
let queue = Promise.resolve();
let connected = false;
let stopping = false;
let interval;

function fatal(error) {
  if (stopping) return;
  stopping = true;
  connected = false;
  clearInterval(interval);
  // Do not log request objects or Discord/DB credentials.
  console.error("Voice tracker stopped:", error.code ?? error.name ?? "Error");
  discord.destroy();
  database.end().catch(() => {});
  setTimeout(() => process.exit(1), 200).unref();
  process.exitCode = 1;
}
function enqueue(work) {
  queue = queue.then(work);
  queue.catch(fatal);
}
function snapshot(reset) {
  const guild = discord.guilds.cache.get(guildId);
  if (!guild || !guild.available) throw new Error("Configured guild is not available. Install the bot there first.");
  const members = voiceSnapshot(guild).filter((member) => !excludedUsers.has(member.userId));
  const presence = presenceSnapshot(guild, members);
  const at = new Date();
  enqueue(async () => {
    const config = await database.query("SELECT discord_guild_id FROM platform_settings WHERE id=true");
    if (config.rows[0]?.discord_guild_id !== guildId) throw new Error("Configured guild changed; restarting tracker.");
    await store.reconcile(members, at, reset);
    await savePresence(database, guildId, presence, at);
  });
}
function ready() {
  try {
    connected = true;
    snapshot(true);
    console.log("Voice tracker connected to configured guild.");
  } catch (error) { fatal(error); }
}
discord.on(Events.ClientReady, ready);
discord.on(Events.ShardResume, ready);
discord.on(Events.ShardDisconnect, () => {
  connected = false;
  const at = new Date();
  enqueue(() => store.disconnect(at));
});
discord.on(Events.GuildUnavailable, (guild) => {
  if (guild.id !== guildId) return;
  connected = false;
  const at = new Date();
  enqueue(() => store.disconnect(at));
});
discord.on(Events.GuildAvailable, (guild) => { if (guild.id === guildId && discord.isReady()) ready(); });
discord.on(Events.GuildDelete, (guild) => {
  if (guild.id === guildId) {
    connected = false;
    enqueue(async () => { await store.disconnect(new Date()); throw new Error("Bot removed from configured guild."); });
  }
});
discord.on(Events.VoiceStateUpdate, (_oldState, state) => {
  if (!connected || stopping || state.guild.id !== guildId || state.member?.user.bot || excludedUsers.has(state.id)) return;
  const member = voiceMember(state);
  const at = new Date();
  const presence = presenceSnapshot(state.guild, voiceSnapshot(state.guild).filter((entry) => !excludedUsers.has(entry.userId)));
  enqueue(async () => { await store.change(member, state.id, at); await savePresence(database, guildId, presence, at); });
});
discord.on(Events.ChannelUpdate, (_old, channel) => { if (connected && channel.guild?.id === guildId) snapshot(false); });
discord.on(Events.GuildRoleUpdate, (_old, role) => { if (connected && role.guild.id === guildId) snapshot(false); });
discord.on(Events.Error, fatal);
discord.on(Events.ShardError, fatal);
database.on("error", fatal);

async function shutdown() {
  if (stopping) return;
  stopping = true;
  connected = false;
  clearInterval(interval);
  discord.destroy();
  const timeout = setTimeout(() => process.exit(1), 10_000).unref();
  try { await queue; await store.disconnect(new Date()); await database.end(); }
  finally { clearTimeout(timeout); }
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
try {
  await database.connect();
  const settings = await database.query("SELECT discord_guild_id FROM platform_settings WHERE id=true");
  guildId = settings.rows[0]?.discord_guild_id;
  if (!guildId || !/^\d{17,20}$/.test(guildId)) throw new Error("Configure the Discord server in Platform settings.");
  store = new VoiceStore(database, guildId);
  const lock = await database.query("SELECT pg_try_advisory_lock(816320402, hashtext($1)) AS acquired", [guildId]);
  if (!lock.rows[0].acquired) throw new Error("Another tracker already owns this guild.");
  await store.disconnect(new Date());
  await discord.login(process.env.DISCORD_BOT_TOKEN);
  interval = setInterval(() => {
    try { if (connected && discord.isReady()) snapshot(false); } catch (error) { fatal(error); }
  }, 30_000);
} catch (error) { fatal(error); }
