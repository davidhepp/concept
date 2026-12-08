# Concept voice tracker

Standalone Discord Gateway bot for the server selected in Platform settings. The website stays on Vercel; this service runs with Docker Compose on `david@10.0.0.4`, in `/home/david/concept-bot`. It exposes no ports and does not join voice or record audio. The seeded server is `605325191991656470`; change it through `/admin/settings`.

## Setup

1. Apply app migrations with `npm run db:migrate` from the repository root.
2. Store `DISCORD_BOT_TOKEN=...` in `/home/david/concept-bot/.env`, mode `600`. Install that bot into the server configured in Platform settings. Only the `Guilds` and `GuildVoiceStates` intents are used; privileged member, presence and message-content intents are unnecessary. Grant access to any voice channels you want tracked, without Administrator permission.
3. From the repository root, run `node --env-file-if-exists=.env scripts/provision-voice-bot.mjs`. It creates a separate login restricted to the three voice tables (plus read-only access to platform settings) and securely writes `runtime.env` on the host. Running it again rotates that login's password; restart the bot afterward. A direct Neon connection is required for the session advisory lock.
4. Transfer this directory's Dockerfile, Compose file, source, and package/lock files to `/home/david/concept-bot/`. Preserve `.env` and `runtime.env`.
5. On the host, run `docker compose -p concept-voice -f /home/david/concept-bot/compose.yaml up -d --build`.

## Operation

- Status: `docker compose -p concept-voice -f /home/david/concept-bot/compose.yaml ps`
- Logs: `docker compose -p concept-voice -f /home/david/concept-bot/compose.yaml logs --tail 50`
- Stop: `docker compose -p concept-voice -f /home/david/concept-bot/compose.yaml down`
- The container restarts automatically after failures and host reboots (when Docker starts).
- A database advisory lock prevents two trackers from counting the same guild concurrently.
- Joins, moves, and leaves create per-channel sessions. Muting/deafening do not split sessions; AFK channels and stage channels count. Bot accounts are excluded. Existing voice members start counting at the first successful bot connection, with no historical backfill.
- Live occupied-channel snapshots are written on voice events and every checkpoint for the Wheel feature. They include current members and channel permission metadata; website requests verify approved membership and filter channel visibility. No extra privileged intents or public bot ports are needed.
- Every 30 seconds the current voice state is reconciled and confirmed time is persisted. Reconnects/restarts close prior sessions at their last checkpoint and begin new observations. Downtime is excluded, so short unobserved gaps can undercount rather than overcount. No duration is inferred from silence, speaking, or presence.
- Raw closed sessions are removed after 365 days. Their durations and session counts are archived on the participant first, so lifetime totals survive cleanup without retaining older channel details. Profiles without raw sessions or archived activity are removed. The overview offers rolling Day (24 hours), Month (30 days), Year (365 days), and All time views, displays the top 20, and includes the signed-in user's own rank even outside the top 20. The Discord account ID in Better Auth is the join key, never a display name.
- Voice activity is visible only for approved website accounts. No voice channel names or individual session timestamps are sent to the browser. Refreshes every 30 seconds while the overview is visible. Offline tracking is explicitly indicated.
- Privacy requests can be handled by deleting the participant for the requested guild/user ID (its sessions cascade). To stop observing a member after an objection, add their Discord ID to the comma-separated `EXCLUDED_DISCORD_USER_IDS` value in the server's `.env`, restart the tracker, then delete the participant. Website account deletion alone does not stop future server-side observations; removing the bot or channel visibility stops collection.

The host uses existing hardware and Internet access; no Render service is required. Treat both env files as secrets; never commit them. No bot token is needed on Vercel; website role checks use each signed-in user’s OAuth membership permission.
