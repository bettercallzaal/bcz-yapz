# BCZ YapZ production checklist

## Before the show

- [ ] Confirm the guest's preferred spelling, aliases and organization with the guest. Check the title and every guest credit against that spelling.
- [ ] Add the scheduled episode to `content/upcoming/`. Check the date, time zone, guest and links on Live and the numbered page. Remove the upcoming entry when the replay takes its place.

## Prepare the replay

- [ ] Add `content/transcripts/YYYY-MM-DD-guest.md`. Check the unique episode number, stable slug, show, host, guest, date, duration, video ID and YouTube URL. Keep existing numbers and URLs.
- [ ] Verify the replay opens to the correct recording. Check Twitch and X replay links when available. Channel and announcement links do not count as replays.
- [ ] Put approved artwork in `public/thumbnails/<slug>.jpg` and set `thumbnail_override`, or omit the override for `public/thumbnails/default.jpg`. Check the crop on desktop and mobile.
- [ ] For an approved recording, run `yt-dlp --ignore-config --skip-download --write-auto-subs --sub-langs en --sub-format vtt VIDEO_URL` without login. If captions are unavailable, record the error, leave the transcript pending and defer unsupported content.
- [ ] Set `transcript_source: youtube-auto-en` for automatic captions. Below `## Transcript`, use one line per paragraph beginning with `[HH:MM:SS]` from the cue start. Remove VTT markup and rolling duplicates. Check names and timing against the recording. Leave unknown speakers unattributed.
- [ ] Preserve any human summary. Otherwise write a short summary supported by the transcript. Add relevant `topics`, three to five `takeaways` and ordered `chapters` in frontmatter. Give each chapter a quoted `timestamp` in M:SS or H:MM:SS and a `title`. Match a paragraph start within the recording.
- [ ] Check the episode, archive, topic links, search results, player seeks and transcript anchors on desktop and mobile. Verify the numbered URL resolves to the replay.
- [ ] Check `/feed.xml` for a single new item, correct date and link, valid XML, and unchanged older GUIDs.

## Approval

- [ ] Run lint, typecheck, Vitest, Python tests and a production build. Attach local desktop and mobile screenshots and report outstanding failures.
- [ ] Open a draft PR and request independent review. Check CI and preview results. Zaal merges.
- [ ] Hold socials and sharing until Zaal explicitly says go. Keep site-only material out of social and promotional copy.
