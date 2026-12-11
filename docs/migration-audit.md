# Migration audit

Audit date: 9 December 2026. Production was inspected in a browser and over HTTP. Content figures come from the 9 December WXR. Nothing here was inferred by filling gaps.

## Sources and how they compare

| Source | Result |
| --- | --- |
| Production site | Live reference for URLs, menu, titles, and layout |
| WXR 9 December 2026 | 257 items. Matches the live post and page sitemaps |
| WXR 3 December 2026 | 250 items. Same posts and pages; homepage and one gallery are older; seven attachments are absent |
| CSV `marcin2_ultrakrew-ok.csv` | Partial dump of a staging site. Not a content source |
| `wp-content/` | Theme, plugins, uploads, legacy galleries, and a page cache |
| `index.php` | Standard WordPress loader |

The CSV records `siteurl` and `home` as `https://test.ultrakrew.pl`, `show_on_front=posts`, an empty active-plugin list, and a date-based permalink structure. Production uses a static front page, post-name permalinks, and the plugins listed below. The CSV's NextGEN tables are the one useful fragment: two galleries, ten pictures in `kiedy-start`.

## Information architecture

The header logo links home. The menu is Wesprzyj akcję, blog, nasz team, Dokumenty (Regulamin, Statut, Aplikacja), O nas, and Konkurs kalendarzowy 2027. On a narrow screen the menu is a checkbox hamburger.

The homepage is a campaign page: title, edition dates 4–10 January 2027, bank details with a copy button, a coast illustration from Świnoujście to Piaski, three animated counters, the story of the campaign, a photo gallery, partner logos, and patronage logos. The footer repeats the mission, address, registration numbers, and bank account.

`/blog/` lists ten post teasers with date, category, title, excerpt, and "Czytaj więcej". Filters are Wszystkie, bieg, konkurs, and trening. `uncategorized` is hidden with CSS. There is no pager in the template, while `/blog/page/2/` and `/blog/page/4/` return 200 and hold the older posts. `/blog/page/5/` returns 404.

A single post shows the date, the title as an `h3`, the body, and previous/next links. Pages other than the homepage also lack an `h1`. The statute, regulations, and GoKrew legal page load a small table-of-contents toggle.

## Functionality that exists

| Behaviour | Where it lives | Migration treatment |
| --- | --- | --- |
| Static pages and posts | WordPress content | Content collections |
| Post archive, 10 per page, category filter | `index.php` | Rebuild with a visible pager |
| Featured image on the teaser | theme, size `blog-thumb` (that size is not registered in `functions.php`) | Featured image field |
| Envira lightbox galleries | homepage | PhotoSwipe over structured images |
| Native logo galleries | homepage | Same, using the December 2026 galleries |
| Animated counters | homepage `data-val` 26694, 170000, 5500, `counter.js` | Editable fields and a small script |
| Copy bank account | homepage and support page, `copy-account.js` | Keep the button |
| Table of contents | pages 287, 413, 1055 | A contents list generated from headings |
| GA4 | theme header | Do not carry it. Visit counts stay in Cloudflare (D020) |
| RSS feed | `/feed/` returns 200 | Optional. Not required for the editorial workflow |
| Comments | zero comments; one default sample row in the CSV | Omit |
| Forms | none | None to rebuild |
| Video embeds | none in content; a lazy-load plugin and embed CSS exist | Omit until a post needs them |
| GoKrew app | external; legal text is on `/aplikacja/` | Keep the page, not the app |
| Social | Facebook links inside posts; footer has no social icons | Keep real destinations, strip tracking parameters |

## Plugins and what they actually do

| Plugin | Role on this site |
| --- | --- |
| envira-gallery-lite | Three galleries used on the homepage |
| svg-support | SVG uploads, including the logo and map |
| wp-fastest-cache | HTML cache under `wp-content/cache/` |
| wp-optimize | Cache and WebP derivatives |
| lazy-load-for-videos | No matching video embeds in the export |
| akismet | No visitor comments to protect |
| happy-scss-compiler | Compiles the theme SCSS. A development tool |

Responsive Lightbox left meta keys and one pending thumbnail attachment. The plugin is not in `wp-content/plugins`. NextGEN is not installed; its files and CSV rows remain from an earlier setup.

## URLs and SEO

Production pattern is `https://ultrakrew.pl/{slug}/`. The homepage canonical is `https://ultrakrew.pl/`. `/homepage/` redirects there. Sampled date-based permalinks 404.

Sitemap index: posts, pages, categories, tags, authors. Robots disallow `/wp-admin/` except `admin-ajax.php`, and disallow one WP-Optimize JSON file.

Checked pages all have `<title>ultrakrew</title>`, the same meta description, `lang="en-GB"`, and no Open Graph tags. The blog index has no canonical link. Posts use `h3` for the article title. Two attachments have alt text.

These are defects to correct in the new templates. The correction is proposed decision D007, because it changes the HTML search engines see.

## Content shape

Published: 34 posts, 9 pages. Unpublished: private post 1, draft post 1312, empty draft page 1020. Attachments: 197. Comments: 0. Categories: 4, with most posts left in `uncategorized`. Tags: 13, applied unevenly. Authors: `marcin` for the older posts and `jacek` for posts from September 2023. Their email addresses are in the WXR and are intentionally omitted here.

Four published posts have no featured image: the two 2016 ambassador notes, the April 2025 GoKrew contest, and the January 2026 pier run. The blog still renders an image link for them.

Bodies are mostly paragraphs, headings, lists, and images. One post contains a core gallery block. The homepage contains columns, buttons, custom HTML, two galleries, and three Envira galleries. No tables, forms, scripts, iframes, or PDFs appear in published content.

Two posts point images at `https://localhost/ultrakrew-ok/wp-content/uploads/...`. The block menu and the reusable team block do the same and also name pages `kontakt` and `blog2`, which are not in the export. The live menu does not use that block.

Facebook paste accounts for most external links, including emoji images on `static.xx.fbcdn.net`. Other external hosts in published content: `gokrew.pl`, `razemwgore.ultrakrew.pl`, `lnkd.in`, `policies.google.com`, `www.apple.com`, `firebase.google.com`, `trakcourse.com`, and `trackcourse.com`.

Full lists are in `docs/content-inventory.md` and `docs/url-inventory.csv`.

## Media

Uploads are 1 343 files and 143.7 MiB. About 1 042 of those are generated size variants, 81.2 MiB. Full-size files are about 288 files and 61.1 MiB. The largest original is 2.68 MiB. NextGEN files add 4.4 MiB. The whole `wp-content` tree, including plugins and cache, is 212.4 MiB. That is inside the stated 300 MiB limit.

Extensions among attachments: 116 jpg, 41 png, 24 jpeg, 8 svg, 8 webp. No PDF or office documents. Every attachment URL exists as a local file. One sized URL referenced by content, `/wp-content/uploads/2016/12/rozpiska-800x161.png`, was missing locally and returned 404 on production. The reference was removed from the post on 11 December 2026.

Fourteen groups of full-size files are byte-identical, fifteen extra copies, mostly team portraits and logos re-uploaded in a later year.

Detail is in `docs/media-audit.md`.

## Data that is missing or inconsistent

- No per-page SEO fields exist to migrate.
- Alt text is missing on almost every image.
- Featured images are missing on four published posts.
- Homepage counters and the "O nas" page describe different campaign totals.
- The homepage contains both an older Envira logo gallery and a newer core gallery.
- The blog pager is absent, so 24 of 34 posts are not linked from `/blog/`.
- The CSV and the WXR disagree on permalinks, the front page, plugins, and the site URL. The live site agrees with the WXR.
- The channel language is English while the content is Polish.
- Several image links still point at a local development host.

## Risks

- Legal pages are long. A lossy Markdown conversion would damage the statute and the GoKrew policy. Keep HTML where the structure requires it.
- Uploading every WordPress thumbnail would multiply the R2 set without helping the new site.
- Building before the homepage galleries are checked against the live page could publish the 2023 logo set over the December 2026 set.
- Rewriting Facebook URLs carelessly can drop the visible link text or keep tracking parameters.
- Treating the CSV as production would publish the wrong permalink scheme and could copy a password hash into the project.
- Remote R2 and CMS authentication cannot be claimed to work until credentials exist and the small publishing test passes.

## Recommended strategy

1. Lock the 9 December WXR as the source.
2. Generate posts and pages with a repeatable script. Preserve dates, slugs, and public status. Write a report that accounts for every published source entry.
3. Rewrite media URLs, localhost URLs, and internal links. Strip Facebook tracking parameters. Replace Facebook emoji images with the emoji character.
4. Model the homepage galleries from the galleries that production actually shows.
5. Upload full-size editorial files to R2 after a one-post proof. Keep the original archive locally.
6. Rebuild the templates from the audited pages. Give the blog a pager and give each URL a unique title.
7. Configure Sveltia so the next post can be published without a developer. Run that proof before the bulk media upload.

## Blockers and optional work

**Blockers for remote publishing, not for local implementation**

- Cloudflare account, R2 bucket, media hostname, restricted token, and auth worker.
- GitHub repository and Pages project.

**Owner decisions, listed in `docs/decisions.md`**

- URL and archive policy, unpublished entries, gallery choice, titles and language, bank versus Buy Me a Coffee, analytics consent, and the truncated instruction.

**Not blockers**

- Image alt text can ship empty and be edited later.
- Stale "O nas" figures can ship as they are.
- Identical display titles on different slugs can ship as they are.
- RSS, author biographies, and GSAP can wait.

## Phase 1 gate

The audit, inventory, URL list, media audit, architecture, and implementation plan are written. The site has not been scaffolded and no content has been migrated. The next step is the owner's review of the open questions in `docs/decisions.md`.
