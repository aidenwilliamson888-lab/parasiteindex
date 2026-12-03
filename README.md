# Parasite Indexing Engine v1.0 (Cloudflare Pages + Functions + R2)

## What this version does
- Unlimited batches, with a maximum of 1,000 URLs per batch.
- JSON records stored in Cloudflare R2 (no D1 / SQL).
- URL reachability and basic indexability checks (HTTP status, final URL, robots meta, X-Robots-Tag, canonical, title).
- Per-batch RSS 2.0 feeds and a Master RSS feed.
- Public HTML discovery page per batch and a master discovery page.
- PubSubHubbub hub ping after feed generation/update.
- FeedBurner source URL fields and ping URL helper. FeedBurner registration/management remains manual; Google FeedBurner does not provide a supported public API for automatically creating arbitrary new feeds.
- CSV / JSON export, batch history, duplicate detection across batches, retryable URL checks.

## Important indexing limitation
This tool improves URL quality checks and discovery signals. It cannot guarantee Google indexing, and it cannot force indexing of third-party URLs. A successful RSS publication or HTTP 204 from PubSubHubbub only means the hub accepted the notification, not that Google crawled or indexed each item. Use it only for URLs you are authorized to promote. Do not use it for comment spam, fake links, or bypassing platform controls.

## Deploy
1. Create an R2 bucket named `parasite-index-json`.
2. In Cloudflare, create a Pages project connected to this folder (or upload the project using Wrangler).
3. Run `npm install -g wrangler` if Wrangler is not installed.
4. From this folder run:
   `wrangler pages deploy public --project-name parasite-indexing-engine`
   For Functions deployment, deploy from the project root using Cloudflare Pages Git integration or `wrangler pages deploy public --project-name parasite-indexing-engine` with the `functions/` directory included in the project source. For the most reliable setup, connect the repository to Pages and set build output directory to `public`.
5. In Pages > Settings > Functions > R2 bucket bindings, bind variable `DATA` to `parasite-index-json`.
6. In Pages > Settings > Variables and Secrets, add secret `ADMIN_TOKEN` with a long random value.
7. Redeploy. Open the Pages URL and enter the token in Settings.

## Feed URLs
- Batch: `https://YOUR-PAGES-DOMAIN/feed/BATCH_ID.xml`
- Master: `https://YOUR-PAGES-DOMAIN/feed/master.xml`
- Discovery page: `https://YOUR-PAGES-DOMAIN/feed/BATCH_ID.html`
- Master discovery: `https://YOUR-PAGES-DOMAIN/feed/master.html`

## PubSubHubbub
The feed includes:
`<atom:link rel="hub" href="https://pubsubhubbub.appspot.com/"/>`
The application sends a form-encoded POST with `hub.mode=publish` and `hub.url=<feed URL>` after writing the feed. The hub's acceptance is not proof of Google indexing.

## FeedBurner
Submit each public RSS URL to FeedBurner manually. Store the resulting FeedBurner URL in the batch settings if you want it visible in the dashboard. FeedBurner automation is intentionally limited to supported ping/URL recording; it does not attempt undocumented feed-creation APIs.

## Operational notes
- Processing runs in bounded chunks; click Continue until the batch is complete. This avoids a single long-running request timing out.
- The URL checker fetches URLs from the Pages Function. Some sites block automated fetches, require JavaScript, or reject cross-origin/bot requests; those results are marked as uncertain.
- RSS feed item titles use fetched page titles where available, otherwise the URL.
- Keep the Pages project private to your own account; protect API calls with `ADMIN_TOKEN`.
