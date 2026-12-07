-- Existing accounts keep their access. New accounts require admin approval.
UPDATE "user" SET role = 'user' WHERE role IS NULL OR role = '';
ALTER TABLE "user" ALTER COLUMN role SET DEFAULT 'guest';
