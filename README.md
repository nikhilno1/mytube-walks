# MyTube

Audio episodes for walks and workouts. Each one takes several videos on a single question, on technology, work or living well, and retells them as one story of 9 to 17 minutes. Every speaker is named and linked.

**Listen:** https://mytube-walks.nikhil-no-1.workers.dev
**Podcast feed:** https://mytube-walks.nikhil-no-1.workers.dev/feed.xml

The scripts are written by AI from the videos' transcripts, and the voice, Maya, is computer-generated. The site says so on every page.

## Guides

- [User guide](docs/USER_GUIDE.md): listening, podcast apps, sharing, and fixes for common problems.
- [Publishing](docs/PUBLISHING.md): how a change reaches the live site, how to undo one, and how to use your own domain.

## What is in this repository

| Path | What it is |
|---|---|
| `public/` | The finished site: pages, audio, pictures and the podcast feed. Generated, so don't edit it by hand. |
| `wrangler.jsonc` | Tells Cloudflare what to publish. |
| `docs/` | The guides. |

The tools that record the audio and build `public/` are kept separately and are not in this repository.

## How it works

Every push to `main` makes Cloudflare publish `public/`, usually within a minute or two. There is no server code, database, account system, cookie or tracking. The browser remembers a listener's place on their own device.

This repository is public: never add private notes, keys or transcripts of the source videos.
