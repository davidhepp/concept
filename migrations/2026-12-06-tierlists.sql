create table "tierlist" (
  "id" uuid primary key,
  "author_id" text not null references "user"("id") on delete cascade,
  "title" text not null check (length(title) between 1 and 100),
  "description" text not null default '',
  "board" jsonb not null,
  "version" integer not null default 0,
  "created_at" timestamptz not null default now(),
  "updated_at" timestamptz not null default now()
);
create index "tierlist_updated_idx" on "tierlist" ("updated_at" desc, "id");
create index "tierlist_author_idx" on "tierlist" ("author_id");
create table "tierlist_image" (
  "id" uuid primary key,
  "tierlist_id" uuid not null references "tierlist"("id") on delete cascade,
  "data" bytea not null,
  "created_at" timestamptz not null default now()
);
create index "tierlist_image_tierlist_idx" on "tierlist_image" ("tierlist_id");
