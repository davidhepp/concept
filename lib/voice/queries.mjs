// Only confirmed time counts. Open sessions never extrapolate past a heartbeat.
export const activityQuery = `
  WITH recent AS (
    SELECT s.user_id,
      sum(GREATEST(0, extract(epoch FROM (
        LEAST(COALESCE(s.ended_at, s.observed_until), now()) -
        CASE WHEN $3::int=0 THEN s.started_at ELSE GREATEST(s.started_at, now() - $3::int * interval '1 day') END
      ))))::float8 AS seconds,
      count(*)::int AS sessions,
      bool_or(s.ended_at IS NULL AND s.observed_until > now() - interval '90 seconds') AS online
    FROM voice_session s
    WHERE s.guild_id=$1 AND ($3::int=0 OR s.observed_until > now() - $3::int * interval '1 day')
    GROUP BY s.user_id
  ), activity AS (
    SELECT p.user_id,
      COALESCE(r.seconds,0) + CASE WHEN $3::int=0 THEN p.archived_seconds ELSE 0 END AS seconds,
      COALESCE(r.sessions,0) + CASE WHEN $3::int=0 THEN p.archived_sessions ELSE 0 END AS sessions,
      COALESCE(r.online,false) AS online
    FROM voice_participant p LEFT JOIN recent r ON r.user_id=p.user_id
    WHERE p.guild_id=$1 AND (r.user_id IS NOT NULL OR ($3::int=0 AND p.archived_sessions>0))
  ), ranked AS (
  SELECT p.user_id, COALESCE(u.name, p.display_name) AS display_name,
    COALESCE(u.image, p.avatar_url) AS avatar_url, u.id AS account_user_id,
    a.seconds, a.sessions, a.online,
    row_number() OVER(ORDER BY a.seconds DESC, p.user_id ASC)::int AS rank,
    sum(a.seconds) OVER()::float8 AS total_seconds,
    count(*) OVER()::int AS participants,
    count(*) FILTER(WHERE a.online) OVER()::int AS online_count
  FROM activity a JOIN voice_participant p ON p.guild_id=$1 AND p.user_id=a.user_id
  LEFT JOIN LATERAL (
    SELECT linked.id, linked.name, linked.image FROM account discord
    JOIN "user" linked ON linked.id=discord."userId"
    WHERE discord."providerId"='discord' AND discord."accountId"=p.user_id
    ORDER BY linked.id LIMIT 1
  ) u ON true
  )
  SELECT * FROM ranked WHERE rank <= 20 OR account_user_id=$2 ORDER BY rank
`;
