import { randomUUID } from "node:crypto";

export class VoiceStore {
  constructor(client, guildId) {
    this.client = client;
    this.guildId = guildId;
  }

  async transaction(work) {
    await this.client.query("BEGIN");
    try {
      await work();
      await this.client.query("COMMIT");
    } catch (error) {
      await this.client.query("ROLLBACK");
      throw error;
    }
  }

  async closeUnobserved() {
    await this.client.query(
      "UPDATE voice_session SET ended_at = observed_until WHERE guild_id = $1 AND ended_at IS NULL",
      [this.guildId],
    );
  }

  async status(connected, at) {
    await this.client.query(
      `INSERT INTO voice_tracker(guild_id, connected, last_seen_at) VALUES ($1,$2,$3)
       ON CONFLICT(guild_id) DO UPDATE SET connected = $2, last_seen_at = $3`,
      [this.guildId, connected, at],
    );
  }

  async disconnect(at) {
    await this.transaction(async () => {
      await this.closeUnobserved();
      await this.status(false, at);
    });
  }

  async member(member, userId, at) {
    const active = await this.client.query(
      "SELECT id, channel_id FROM voice_session WHERE guild_id = $1 AND user_id = $2 AND ended_at IS NULL FOR UPDATE",
      [this.guildId, userId],
    );
    const session = active.rows[0];
    if (session && session.channel_id !== member?.channelId) {
      await this.client.query(
        "UPDATE voice_session SET observed_until = GREATEST(observed_until, $2), ended_at = GREATEST(observed_until, $2) WHERE id = $1",
        [session.id, at],
      );
    }
    if (!member) return;
    await this.client.query(
      `INSERT INTO voice_participant(guild_id,user_id,display_name,avatar_url,updated_at) VALUES($1,$2,$3,$4,$5)
       ON CONFLICT(guild_id,user_id) DO UPDATE SET display_name=$3,avatar_url=$4,updated_at=$5`,
      [this.guildId, userId, member.displayName, member.avatarUrl, at],
    );
    if (session?.channel_id === member.channelId) {
      await this.client.query(
        "UPDATE voice_session SET observed_until = GREATEST(observed_until, $2), channel_name = $3 WHERE id = $1",
        [session.id, at, member.channelName],
      );
    } else {
      await this.client.query(
        `INSERT INTO voice_session(id,guild_id,user_id,channel_id,channel_name,started_at,observed_until)
         VALUES($1,$2,$3,$4,$5,$6,$6)`,
        [randomUUID(), this.guildId, userId, member.channelId, member.channelName, at],
      );
    }
  }

  async change(member, userId, at) {
    await this.transaction(async () => {
      await this.member(member, userId, at);
      await this.status(true, at);
    });
  }

  async reconcile(members, at, reset = false) {
    await this.transaction(async () => {
      if (reset) await this.closeUnobserved();
      const currentIds = members.map((member) => member.userId);
      // A missed leave cannot be dated reliably: stop at its last confirmed checkpoint.
      await this.client.query(
        `UPDATE voice_session SET ended_at = observed_until
         WHERE guild_id = $1 AND ended_at IS NULL AND NOT(user_id = ANY($2::text[]))`,
        [this.guildId, currentIds],
      );
      for (const member of members) await this.member(member, member.userId, at);
      await this.status(true, at);
      await this.client.query(
        `WITH expired AS (
           DELETE FROM voice_session WHERE guild_id = $1 AND ended_at < $2::timestamptz - interval '365 days'
           RETURNING user_id, extract(epoch FROM ended_at-started_at) AS seconds
         ), totals AS (
           SELECT user_id, sum(seconds) AS seconds, count(*) AS sessions FROM expired GROUP BY user_id
         )
         UPDATE voice_participant p SET archived_seconds=p.archived_seconds+t.seconds,
           archived_sessions=p.archived_sessions+t.sessions
         FROM totals t WHERE p.guild_id=$1 AND p.user_id=t.user_id`,
        [this.guildId, at],
      );
      await this.client.query(
        `DELETE FROM voice_participant p WHERE guild_id=$1 AND archived_sessions=0
         AND NOT EXISTS(SELECT 1 FROM voice_session s WHERE s.guild_id=p.guild_id AND s.user_id=p.user_id)`,
        [this.guildId],
      );
    });
  }
}
