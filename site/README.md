# Sasank & Debapriya — wedding site

Live at **https://sasankdebapriya.lyfai.me** (the QR on both printed cards points here).

```
site/
  public/         the website (index.html, styles.css, app.js, img/)
  server.js       serves the site + RSVP/wishes/game API + /admin  (Node 18+, no dependencies)
  quiz.json       questions for the Team Bride vs Team Groom game (answers stay on the server)
  data/           created on first run: rsvps.json, wishes.json, scores.json  ← back this up
```

## Run on the home server

**Docker (recommended):** run from the repo root, see the root `README.md`
```sh
cp .env.example .env          # then put a long random secret in ADMIN_KEY
docker compose up -d --build  # guest data lives in the Docker volume "wedding-data"
```

**Or plain Node**
```sh
ADMIN_KEY='long-random-secret' PORT=8080 node server.js
```

The site listens on `127.0.0.1:8080` (Docker) — publish it with your Cloudflare Tunnel:

```yaml
# ~/.cloudflared/config.yml
ingress:
  - hostname: sasankdebapriya.lyfai.me
    service: http://localhost:8080
  - service: http_status:404
```
then `cloudflared tunnel route dns <tunnel-name> sasankdebapriya.lyfai.me`.

## Admin

Open `https://sasankdebapriya.lyfai.me/admin`, enter `ADMIN_KEY`.
- Headcount per day, who needs a stay in Puri, full RSVP list, CSV download.
- Wishes list: **Hide** removes a wish from the sea without deleting it.

## Personal links

Add `?to=Name` to greet a guest by name and pre-fill their RSVP, e.g.
`https://sasankdebapriya.lyfai.me/?to=Mausi`

## Updating content

- Photos: replace files in `public/img/` (keep names, or edit `index.html`). Story cards are in the `#moments` section.
- Text and events: `public/index.html`. Calendar times: `EV` in `public/app.js`.
- Placeholder photos are from Wikimedia Commons — credits are in the footer; remove a credit when you replace that photo.

## Our story (chapters with film strips)

The story lives in `public/story/story.json`, one entry per story point (not per year), in order:
How we met → Growing up → Hard times → Loving → Adventures → Celebrating → Still holding on → Engagement → Pre-wedding moments → Marriage.

```json
{ "key": "grow", "label": "Growing up", "title": "Growing up together",
  "text": "A few lines about this part of our story…",
  "photos": [ { "src": "story/img/grow-1.webp", "thumb": "story/img/grow-1-sm.webp", "year": 2016, "caption": "Always in each other's corner" } ] }
```

- Photos in a chapter can come from any year: `year` shows on the film edge and under the caption.
- Remove `"draft": true` once a chapter's text is written, and remove `"sample": true` stand-in photos.
- Marriage starts with empty frames (`placeholders`); add photos as each event happens, with `"event": "Haldi"` etc.
- Add photos with `tools/add-story-photo.sh <photo> <name>` (makes a 1600 px copy for the full-screen viewer and a small copy for the film).
- No restart needed: the page reads the file fresh each visit.
