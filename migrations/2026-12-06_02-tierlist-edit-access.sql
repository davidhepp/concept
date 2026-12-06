create table "tierlist_edit_access" (
  "tierlist_id" uuid not null references "tierlist"("id") on delete cascade,
  "user_id" text not null references "user"("id") on delete cascade,
  "status" text not null check (status in ('pending', 'approved', 'denied')),
  "requested_at" timestamptz not null default now(),
  primary key ("tierlist_id", "user_id")
);
create index "tierlist_edit_access_status_idx" on "tierlist_edit_access" ("tierlist_id", "status");
