ALTER TABLE discord_membership ADD COLUMN is_member boolean NOT NULL DEFAULT false;
-- Refresh old cache entries so non-members cannot be confused with members without extra roles.
UPDATE discord_membership SET checked_at=now()-interval '1 day';

CREATE TABLE voice_presence (
  guild_id text PRIMARY KEY,
  snapshot jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='concept_voice_bot') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON voice_presence TO concept_voice_bot;
  END IF;
END $$;
