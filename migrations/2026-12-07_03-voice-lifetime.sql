ALTER TABLE voice_participant
  ADD COLUMN archived_seconds double precision NOT NULL DEFAULT 0 CHECK (archived_seconds >= 0),
  ADD COLUMN archived_sessions bigint NOT NULL DEFAULT 0 CHECK (archived_sessions >= 0);
