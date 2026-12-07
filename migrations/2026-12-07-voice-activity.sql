CREATE TABLE voice_participant (
  guild_id text NOT NULL,
  user_id text NOT NULL,
  display_name text NOT NULL,
  avatar_url text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE voice_session (
  id uuid PRIMARY KEY,
  guild_id text NOT NULL,
  user_id text NOT NULL,
  channel_id text NOT NULL,
  channel_name text NOT NULL,
  started_at timestamptz NOT NULL,
  observed_until timestamptz NOT NULL,
  ended_at timestamptz,
  FOREIGN KEY (guild_id, user_id) REFERENCES voice_participant(guild_id, user_id) ON DELETE CASCADE,
  CHECK (observed_until >= started_at),
  CHECK (ended_at IS NULL OR (ended_at >= started_at AND ended_at <= observed_until))
);
CREATE UNIQUE INDEX voice_session_active ON voice_session(guild_id, user_id) WHERE ended_at IS NULL;
CREATE INDEX voice_session_activity ON voice_session(guild_id, observed_until DESC);

CREATE TABLE voice_tracker (
  guild_id text PRIMARY KEY,
  connected boolean NOT NULL DEFAULT false,
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
