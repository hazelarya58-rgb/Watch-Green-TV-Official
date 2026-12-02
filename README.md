# Watch Green TV Official - website

Static website (no build step) + one Netlify Function. Publish directory: `.`  |  Build command: none.

## 1. Accounts, sign in and reviews (Supabase - free plan is enough)
1. Create a free project at supabase.com.
2. SQL Editor > New query > paste the whole file `supabase.sql` > Run.
3. Project Settings > API: copy the **Project URL** and the **anon public** key (it is safe to be public).
4. Open `config.js` and fill `supabaseUrl` and `supabaseAnonKey`.
5. Authentication > URL Configuration: set **Site URL** to your website address and add `https://YOUR-SITE/account.html` to Redirect URLs.
6. (Optional) Authentication > Providers > Google: enable it, then set `googleLogin: true` in `config.js`.
7. (Optional) Authentication > Providers > Email: switch "Confirm email" off if you do not want a confirmation email.

To hide an abusive review: Table Editor > reviews > set `status` to `hidden` (or delete the row). Redeploy after editing `config.js`.

## 2. Automatic videos and new dramas from YouTube
- Option A (recommended): Google Cloud > enable "YouTube Data API v3" > create an API key > restrict it to HTTP referrers (your website address) and to the YouTube Data API only > put it in `config.js` as `youtubeApiKey`.
- Option B: set `YOUTUBE_API_KEY` as a Netlify environment variable (used by `netlify/functions/youtube.js`, never exposed). Without any key only the latest ~15 uploads of each list appear.

New videos appear in Latest Videos / Episodes / Trailers / OSTs. A new **public playlist** on the channel appears as a new drama card (page: `/watch.html?list=ID`).
Test the function after deploying: open `/.netlify/functions/youtube` (JSON with `items`).

## 3. Manual video list
`data/videos.json` - add real videos (id, title, category, drama, published). Merged with the YouTube data.

## 4. Other
- Old address `/dramas/haweli-number-13` redirects to `/dramas/haveli-number-13/` (netlify.toml).
- Google Search Console: add the property, verify, submit `/sitemap.xml`.

## 5. Owner pages (not linked publicly)
- `/admin.html` - dashboard: members, reviews, unique visitors, page views, visitors who left after one page, visitors who came back, average pages per visitor, where visitors came from, top pages, and **backup downloads** (members CSV, reviews JSON, page views CSV). Needs `supabase.sql` part 2 and your email in the `admins` table. Sign in with that email at `/account.html`, then open `/admin.html`.
- `/setup.html` - setup check: shows green/red ticks for Supabase, YouTube and the manual video list.
- Visits are counted **only** for visitors who press "Accept all" on the cookie banner. Unique visitors are approximate (one random ID per browser).

## 6. Backup
Keep (1) the website zip file, (2) the three downloads from `/admin.html`, and (3) your Supabase project (Project Settings > Database > Backups on paid plans). Do the downloads regularly.

## 7. Hosting credits
The website folder is about 60 MB because of the video clips. If your host limits monthly bandwidth, move rarely-needed clips to YouTube or use a host without bandwidth limits (for example Cloudflare Pages).

## 8. Assistant chat, gallery and effects
- The chat button (bottom right) is a **website assistant**: it answers from the information on your site (dramas, episodes, shorts, songs, reviews, sign in) and never invents cast, dates or numbers. It works without any key.
- **Real AI mode (optional, paid):** get an Anthropic API key, add it in Netlify > Environment variables as `ANTHROPIC_API_KEY` (optional `ANTHROPIC_MODEL`), set `aiChat: true` in `config.js`, redeploy. If the AI is unavailable the assistant falls back to the built-in answers. The function (`netlify/functions/chat.js`) limits each visitor to 20 questions per hour per server instance and only answers from the facts written inside it. Update those facts when you add a drama.
- Poster gallery images come from `/images/`. Effects live in `fx.js` (3D tilt, parallax, coverflow gallery).

## Vercel deploy (this version)
- Import the folder/zip into Vercel (Framework: Other, no build command, output directory: `.`).
- `vercel.json` replaces netlify.toml/_redirects/_headers. `/.netlify/functions/*` URLs are rewritten to `/api/*` so the site code works unchanged.
- Environment variables (Vercel > Settings > Environment Variables): `YOUTUBE_API_KEY`, `ANTHROPIC_API_KEY` (optional).
- Videos are ~60 MB; Vercel Hobby has a 100 GB/month bandwidth limit.
