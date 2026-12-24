# MyTube

The finished site is in `public/`. Cloudflare publishes it on every push to `main`, using `wrangler.jsonc`.

In Cloudflare, under Settings, Builds: leave the build command empty and use `npx wrangler deploy` as the deploy command.

Live site: https://mytube-walks.nikhil-no-1.workers.dev
