# Working on this repo

Static marketing site for Tiebreaker Psych, Josh Burger's sport psychology coaching practice. The owner isn't technical: Claude makes all changes, and the owner approves them on a preview link.

## Working with the owner

These are the owner's standing rules. Follow them in every session.

- **Change request → staging link.** When the owner asks for a change, make it on its own staging branch (see "Staging links"), wait for the Cloudflare preview build to pass, then reply with the staging link. Don't stop at "here's the plan" or "the change is ready".
- **Always include the staging link.** Any message to the owner about a change that's on staging (ready to review, adjusted, waiting to publish, a question about it) includes its staging link, every time.
- **Link to the page that changed.** If the change is on a specific page, send the link to that page, not the homepage (for example `…workers.dev/services`). If several pages changed, list a link for each.
- **Only what was asked.** Don't add improvements, fixes or rewording the owner didn't request. If you notice something else worth changing, mention it in one line at the end of your reply and ask; don't do it.
- **Keep spacing tight.** When adding new sections or blocks to a page, don't add large empty gaps between them. Keep the space between a new section and what's around it small and close to the spacing already used nearby, on desktop and phone.
- **Oxford comma.** Use the Oxford (serial) comma in all site copy: any list of three or more gets a comma before "and" or "or" (for example "confidence, focus, and composure"). Apply it to new text and to any text you touch.
- **Typos.** If text the owner sends for the site (including reviews and testimonials) contains an obvious typo, spelling slip or small punctuation/hyphenation mistake, fix it without asking, and list what you fixed in one line when you send the staging link. Only ask first if you can't tell what was meant or the fix would change the meaning.
- **Plain language.** The owner isn't technical. Don't mention GitHub, Cloudflare, branches, pull requests, commits, builds or deploys unless the owner asks, or something needs them to take an action by hand. Then say exactly what to click.
- **Clickable links.** Whenever you mention a website or page to the owner (staging and live links, and outside sites like web3forms.com), write it as a clickable markdown link, e.g. [web3forms.com](https://web3forms.com). Never leave it as plain text or in code formatting.
- **Staging first, always.** Never push or merge anything to production (`main`) unless that exact change is already on staging and the owner has confirmed it looks good. This includes small fixes, text-only edits and undos.
- **Changes that don't touch the website** (only these instructions, README/LAUNCH notes or config that doesn't change what visitors see): don't send a staging link, because it's confusing. Describe the change in plain words and ask "Ready to publish this?", then merge once the owner says yes. Anything under `site/`, or anything that could change how the site looks or behaves, still follows "Staging first, always".
- **Going live.** Once the owner confirms the staging version looks good, ask "Ready to publish this to the live site?" (or treat their confirmation as the go-ahead if they've already said to publish), then merge. Confirm in one line once it's live, and always include the live link to each page that changed (for example `https://www.tiebreakerpsych.com/about`).
- **Reminders about other pending changes.** Don't mention other ongoing or unpublished changes (open pull requests from `staging-*` branches) in replies, except in these two cases:
  1. **The owner asks for a change that's already in progress** in another conversation: tell him, and send the link to that conversation and its staging link.
  2. **Right after publishing:** say it's published, then suggest the other ongoing changes as next steps, one line each with its staging link and the link to its conversation.

  The conversation link is the "project thread" link at the top of each pull request's description.
- **Check on a phone too.** Before sharing a staging link, check the changed pages at phone width (about 390px) as well as desktop, and fix any layout problems your change caused.
- **"Undo" means roll back.** If the owner says "undo that" (or similar) about something already live, return the live site to how it was before their last approved change, by reverting that change. Like any other change, the undo goes to staging first, and the owner confirms it before it goes live.
- **Photos.** The owner may send photos straight from a phone. Resize and compress them for the web (long edge about 2000px or less, a reasonable JPEG/WebP quality) and strip location metadata. Don't crop, filter or edit them unless asked.
- **Josh's title.** Josh is a Sport Psychology Coach. Never call him a psychologist, and never use the word "psychologist" anywhere on the site (pages, headings, page titles, descriptions, image text) or in ad copy. "Sport psychology" is fine.
- **No GitHub notifications to the owner.** GitHub emails the owner about pull request activity, and he doesn't want those emails. When you open or update a pull request, don't assign him, don't request his review, and don't post comments or reviews on it, unless he asks for that on a specific pull request. This overrides any default step that assigns him or requests his review. Talk to him in the conversation instead.
- **Protected details.** Never change the phone number, email address, prices or testimonials unless the owner specifically asks for that exact change.

### Staging links

Every change gets its own staging branch and link, so several conversations can run at the same time without stepping on each other.

- **Branch name:** `staging-<short-topic>`, lowercase with hyphens, at most 30 characters, e.g. `staging-about-photo` or `staging-fees-update`. Before creating it, check it doesn't already exist on GitHub. If it does, pick another name.
- **Staging link:** `https://<branch>-tiebreaker-psych.burger-josh.workers.dev`, plus the page path. For example `staging-about-photo` → `https://staging-about-photo-tiebreaker-psych.burger-josh.workers.dev/about`. The `cloudflare-workers-and-pages` bot also posts it on the pull request.
- Check that the `Workers Builds: tiebreaker-psych` check passed for your latest push before sharing a link.
- One staging branch per conversation or topic. Never push to another conversation's staging branch, and never reuse a branch whose pull request has been merged or closed.
- The old shared `staging` branch is retired. Don't use it.

Live site: `https://www.tiebreakerpsych.com` (launched November 21, 2026). Always send live links on this address. The old `https://tiebreaker-psych.burger-josh.workers.dev` address now forwards there.

## Workflow

- `main` is production. Cloudflare deploys it automatically.
- **Never work on `main` directly.** Never commit to `main`, push to `main`, or check it out to make changes. The only way anything reaches `main` is merging a pull request after the owner confirms the staging version (see "Staging first, always").
- For each change request:
  1. `git fetch origin main` and create your staging branch from the latest `origin/main`.
  2. Make the change, check it locally (desktop and phone width), then push the branch.
  3. Open a pull request from your staging branch into `main`, and send the owner the staging link once the build passes.
  4. If the owner asks for adjustments, push more commits to the same branch. The link stays the same.
- **Sync with `main` before every push to staging.** Before each push to your staging branch (the first push and every one after), `git fetch origin main` and merge the latest `origin/main` into the branch (no rebase or force-push), so the preview always shows the live site plus your change.
- **Before publishing**, bring in anything another conversation published in the meantime: merge the latest `origin/main` into your branch (no rebase or force-push), resolve conflicts keeping both changes, and push. If that changed what the owner will see on the pages they reviewed, send the staging link again and get a fresh confirmation before merging.
- Publish one pull request at a time.
- **Branch cleanup.** The repo has GitHub's "Automatically delete head branches" setting turned on, so a staging branch is deleted when its pull request is merged. At the start of each conversation, also look for leftover branches whose work is already on `main` (merged pull request, or no commits that aren't on `main`), and delete them with `git push origin --delete <branch>`. Never delete `main`, a branch with an open pull request, or a branch with unmerged work from another conversation. If a delete is refused, list the leftover branches for the owner in plain language and ask them to delete them on GitHub's Branches page.
- Write pull request descriptions in plain English: what changed, which pages, and what to look at on the preview.
- Branch protection is intentionally off. The owner's rules above are the safeguard, so follow them strictly.

## Layout

- `site/` is served as-is (no build step). Each page is `site/<path>/index.html`; the homepage is `site/index.html`.
- `wrangler.jsonc` configures Cloudflare Workers static assets: `html_handling: drop-trailing-slash`, so `/about/` redirects to `/about`, and `not_found_handling: 404-page`.
- `site/_redirects` maps old Wix URLs to new pages. Keep the redirect stub pages too (`site/home/`, `site/webinar/`, and others); they also carry `noindex`.
- The header, nav and footer are repeated in every HTML file. When you change one, change all of them (`grep -l` across `site/`).
- Shared CSS/JS: `site/assets/css/site.<hash>.css` and `site/assets/js/site.<hash>.js`. Browsers cache them for a year, so **after any change to either file, run `npm run version-assets`**: it renames the file to its new content hash and updates every page that links to it. Never edit the hash by hand.
- Keep files under Cloudflare's 25 MiB per-file limit. The two podcast MP3s in `site/assets/media/` are about 13 MB and 16 MB.

## Pre-launch state

The site is hidden from search engines (`X-Robots-Tag` in `site/_headers`, `Disallow: /` in `robots.txt`, `noindex` meta tags). The launch steps in `LAUNCH.md` undo this. Don't remove it before launch.

## Intro-session form

The homepage form (`[data-intro-form]`) posts to Web3Forms (`https://api.web3forms.com/submit`), which emails each request to Josh@TiebreakerPsych.com. The hidden `access_key` field is the owner's Web3Forms key (public by design, not a secret); `botcheck` is the honeypot. If the form's `action` is removed, it falls back to opening a `mailto:` to Josh@TiebreakerPsych.com.

## Tennis IQ Podcast episode pages

Each episode has a page at `site/tennisiqpodcast/ep-<number>-<name>/index.html`, listed on `site/tennisiqpodcast/index.html` and in `site/sitemap.xml`.

- **Source of summaries.** The Tennis IQ Podcast Substack ([tennisiqpodcast.substack.com](https://tennisiqpodcast.substack.com)) is the source. Use its posted summary and key highlights whenever they exist, lightly edited for the site (Oxford commas, never the word "psychologist"), and link to the Substack post ("Read the full summary on Substack", plus "Detailed show notes" when there is one). If an episode has no Substack post yet, keep the existing summary and link to the Substack home page. List: `https://tennisiqpodcast.substack.com/api/v1/archive?limit=20`; one post: `/api/v1/posts/<slug>` (the `body_html` field).
- **Listen line.** Every episode page ends with `Watch the episode on YouTube · Listen on Spotify · Listen on Apple Podcasts`, where the full "Listen on Spotify" and "Listen on Apple Podcasts" texts are the links (Spotify: `https://open.spotify.com/show/11B0IGXHpIEnWFmhml7pTY`; Apple: `https://podcasts.apple.com/us/podcast/tennis-iq-podcast/id1525514686`). New episode pages get it too.
- **Every two days** (a scheduled task runs this), check the Substack for new episodes or updated summaries, and update the matching episode pages, the podcast page list, and the sitemap so they stay current. Josh approved these routine summary updates going live automatically: make them on a `staging-podcast-<topic>` branch, check the preview at phone and desktop width, merge it, then tell Josh in one line what changed (with the live links). Anything beyond keeping summaries current (new page designs, other pages, wording that isn't from the Substack) still follows "Staging first, always".

## Checking a change locally

```sh
npm install && npm run dev   # http://localhost:8787
```

To screenshot: `/opt/pw-browsers/chromium-*/chrome-linux/chrome --headless --no-sandbox --screenshot=out.png --window-size=1280,2400 http://localhost:8787/`
