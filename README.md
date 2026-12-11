# Sasank & Debapriya · wedding website

- `site/` — the website (Node server + `public/` pages). See `site/README.md` to run and deploy.
  - `site/data/` holds live guest data (RSVPs, wishes, game scores). It is git-ignored; back it up separately.
  - `site/quiz.json` — questions for the Team Bride vs Team Groom game.
  - `site/public/story/story.json` — the Our Story chapters and photos.
- `docs/cards/` — the printed wedding cards (PDF) and the QR code sources.
- `docs/mockups/` — design mockups (v8, v9).
- `docs/archive/site-v7/` — the previous version of the site.
- `docs/source-images/` — full-size originals of the site photos (the site uses compressed WebP copies).

## Deploy (Docker)

On the server:

```sh
git clone git@github.com:redemption95/SasankAndDebapriya.git wedding && cd wedding
cp .env.example .env                       # set a long random ADMIN_KEY (e.g. openssl rand -hex 32)
docker compose up -d --build               # builds ./site and starts on 127.0.0.1:3003
docker compose logs -f                     # watch it start
curl -s http://127.0.0.1:3003/healthz      # {"ok":true}
```

Then add the nginx block in `deploy/nginx-sasankdebapriya.conf` (proxies `sasankdebapriya.lyfai.me` → `127.0.0.1:3003`), reload nginx, and route the hostname in cloudflared like the other lyfai.me sites.

- **Update:** `git pull && docker compose up -d --build`
- **Admin:** `https://sasankdebapriya.lyfai.me/admin` (log in with `ADMIN_KEY`)
- **Back up guest data** (RSVPs, wishes, scores):
  `docker run --rm -v wedding_wedding-data:/d -v "$PWD":/b alpine tar czf /b/wedding-data-$(date +%F).tgz -C /d .`
- Content that can be edited without a rebuild of code logic still needs `up -d --build` to copy into the image: `site/quiz.json`, `site/public/story/story.json`.
