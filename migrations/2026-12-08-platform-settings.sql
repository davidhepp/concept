CREATE TABLE platform_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  discord_guild_id text NOT NULL CHECK (discord_guild_id ~ '^[0-9]{17,20}$'),
  version integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO platform_settings(id,discord_guild_id) VALUES(true,'605325191991656470');

CREATE TABLE platform_role_rule (
  discord_role_id text PRIMARY KEY CHECK (discord_role_id ~ '^[0-9]{17,20}$'),
  label text NOT NULL,
  auto_approve boolean NOT NULL DEFAULT false,
  show_badge boolean NOT NULL DEFAULT true,
  position integer NOT NULL DEFAULT 0
);
INSERT INTO platform_role_rule(discord_role_id,label,auto_approve,show_badge)
VALUES('696045006062092388','VIP',true,true);

ALTER TABLE "user" ADD COLUMN auto_approval_disabled boolean NOT NULL DEFAULT false;
CREATE TABLE discord_membership (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  guild_id text NOT NULL,
  role_ids text[] NOT NULL DEFAULT '{}',
  verified boolean NOT NULL DEFAULT false,
  settings_version integer NOT NULL,
  checked_at timestamptz NOT NULL DEFAULT now()
);
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='concept_voice_bot') THEN
    GRANT SELECT ON platform_settings TO concept_voice_bot;
  END IF;
END $$;
