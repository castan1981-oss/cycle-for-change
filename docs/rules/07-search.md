<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §7, moved here word for word on Dec 31, 2026. "CLAUDE.md §7" anywhere in the repo means this file. -->

## 7. Search and the Search Lab

- One target query per page: in the `<title>`, the `<h1>` and an `<h2>`. Titles fit 60
  characters (`head()` drops the brand suffix when it won't fit).
- Event markup only for a date still ahead, and never for a red-flagged, hidden or one-source ride. An
  amber flag (the host's page wording moved, a time went missing) keeps the "confirm with the host" nudge on
  the page and keeps the Event: the markup says what the page says (Oct 18, 2026, Robert's OK — 174 pages,
  Critical Mass London among them, had a date on the page and no Event while their amber flags waited for
  a re-check). The rides rebuild runs daily (`rides-weekly-rebuild.yml`) so next-ride dates stay current.
- Real `<meta name="description">`, `<link rel="canonical">`, clean heading order, descriptive
  `alt` on every image.
- **Ride pages answer first** (Oct 25, 2026, the 500K plan): the description leads with when, from where and cost
  (`answerDescription()` in build-rides.js) — a ride on a monthly rule with its next date ("Next ride Fri, Oct 30, 7:30 pm
  GMT from South Bank…"), a weekly ride with its day and time, which never go stale in a snippet; then the kind of ride,
  distance and pace, and the checked date. Monthly-rule rides put "next <Mon D>" in the `<title>` when it fits; a name
  that already says the city doesn't repeat it. Only what the page says.
- A short quotable answer near the top (`.fn-lede` / `.lede`) so assistants can cite it.
- JSON-LD matches the page (field notes: `BlogPosting`, author Robert Castan, publisher Cycle for
  Change). Nothing in the LD that isn't on the page.
- New URLs go in the right sitemap (`sitemap-pages.xml`, `sitemap-events.xml`, `sitemap-calendar.xml`,
  `rides/sitemap.xml`). A redirected URL never sits in a sitemap. `/sitemap.xml` is the index, written from its
  children by `scripts/sitemap-index.js` (each child's lastmod = the newest inside it; every generator runs it at
  the end, Oct 25, 2026). Never hand-edit it.
- Prefer fewer, fuller pages over more, thinner ones. Single-ride pages earn most of the clicks;
  thin city and filter pages earn almost none.
- **AI search is welcome** (Oct 18, 2026): `robots.txt` names the AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot,
  PerplexityBot, Google-Extended, Applebot-Extended…) with an explicit Allow — the competitors block them, and the
  directory is meant to be the cited answer. `/llms.txt` and `/feed.xml` come from `scripts/build-signals.js`; every
  page's `<head>` links the feed. A free ride's Event carries an `Offer` at 0 (`offersLd()` in build-rides.js); an event page's Event carries Offers only from `offers` in its data (the organizer's published price, currency and on-sale status for that edition, `offersLd()` in build-events.js; Nov 24, 2026, after Search Console flagged bare Offers for missing price, priceCurrency and availability) and none when the price isn't known; the
  hubs (`/towns/`, `/field-notes/`, `/tonight/`) carry CollectionPage / WebPage markup. `/tonight/` gets a crawlable
  "Evening rides, by city and day" block (the directory's six cities, rides from 5 pm) written by build-rides.js between
  the `evenings` markers in `cfc-site/tonight/index.html`.
- **IndexNow** (Oct 21, 2026): after every production deploy, `netlify/functions/deploy-succeeded.js` reads the live
  sitemaps and sends Bing (and the other IndexNow engines) the URLs whose lastmod is in the last two days, plus `/`,
  `/rides/`, `/events/2027/` and `/tonight/`. Bing feeds ChatGPT search and Copilot. The key is public by design:
  `cfc-site/02fdf11f9a0f2fd20baefc2d59a0addc.txt` — never delete or rename it. Rules in `netlify/functions/lib/indexnow.js`;
  by hand: `NODE_USE_ENV_PROXY=1 node tools/indexnow.js --dry-run` (or `--all`, `--since <date>`). Only our own sitemap
  URLs are ever sent. Google doesn't read IndexNow; it reads the sitemaps. Tests: `tools/test/indexnow.test.js`.
- **Search Lab** (`seo/README.md`, `seo/crawl.mjs`, `seo/keywords.json`): every PR that changes
  public pages gets one line in its description —
  `Search Lab: <what should move> · <which measure> · read <date>` (2 weeks out for indexing, 4
  for rankings). The Monday run reads these.

### Analytics
- Google Analytics 4, property "Cycle for Change", measurement ID `G-DWNR81WXS3`. The tag is added by
  **Netlify snippet injection** (Site settings → Build & deploy → Post processing), not by the repo —
  don't add a second copy. Search Console: the `https://cycleforchange.org/` URL-prefix property.
- Key events, sent from `/chrome.js` and `/home.js` via `cfcTrack()` only when `gtag` exists:
  `sign_up` (retired with the signup, Oct 9, 2026), `org_ride_click` (a tap to RunSignup / one·n·ten / the Center /
  SFAF), `ride_host_click` (a tap out to a group ride's host), `finder_click` (a homepage finder
  tile: `group_rides` or `events`), `ride_bar_click` (a tap on the Ride with me bar). No personal data in any event.
