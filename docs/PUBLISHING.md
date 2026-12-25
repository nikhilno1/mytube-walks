# Publishing

## How a change goes live

1. The site is built with the separate tools and copied into `public/`.
2. The change is committed and pushed to `main`.
3. Cloudflare publishes it. The commit on GitHub shows a check named "Workers Builds: mytube-walks", with a green tick when it is live.

Nothing is uploaded by hand.

## Cloudflare settings

In Workers & Pages, open **mytube-walks**, then **Settings**, **Builds**:

| Setting | Value |
|---|---|
| Repository | `nikhilno1/mytube-walks` |
| Branch | `main` |
| Build command | empty |
| Deploy command | `npx wrangler deploy` |

The `name` in `wrangler.jsonc` must match the Worker's name, or the build fails.

## Undo a change

**Quickest:** in Cloudflare, open the Worker, then **Deployments**. Use the menu beside an earlier version and choose **Rollback**.

**Lasting:** also undo it on GitHub, or the next push brings it back:

    git revert COMMIT
    git push

## Use your own domain

The domain must already be on your Cloudflare account.

1. Open the Worker, then **Settings**, **Domains & Routes**, **Add**, **Custom Domain**, and enter the address.
2. Build the site again with the new address and push it. Share links and the podcast feed contain the full address, so they are wrong until you do.
3. Update the address in `README.md` and `docs/USER_GUIDE.md`.

People who follow the old feed address will need the new one, so choose a domain before sharing the feed widely.

## Limits

- Cloudflare accepts files up to 25 MiB, about 50 minutes of audio at the current quality.
- The free plan allows 20,000 files per version. Serving them is free.
- Git keeps every version of every recording. At about 5 MB an episode this is fine for the first hundred or so. After that, move the audio to Cloudflare R2.

## If a push doesn't appear

1. Look for the check on the latest GitHub commit. No check means the repository is no longer linked: reconnect it under **Settings**, **Builds**.
2. A red cross means the build failed. Follow its link to the log.
3. A green tick with an old page means a cached copy. Reload after a minute.
