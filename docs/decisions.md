# Decisions

Items marked **recorded** are facts about the sources. D004–D011 were accepted by the project owner on 9 December 2026.

## Recorded

### D001 — 9 December WXR is the content source

The file `ultrakrew.WordPress.2026-12-09.xml` matches the live post and page sitemaps. It supersedes the 3 December export, which lacks seven attachments and an older homepage.

### D002 — The CSV is staging evidence

`marcin2_ultrakrew-ok.csv` describes `https://test.ultrakrew.pl`, which does not resolve. Its permalink structure, front-page settings, empty plugin list, and nearly empty taxonomy contradict production. The NextGEN gallery rows match files on disk and can be used for that legacy gallery only. The file contains a personal admin email and a malformed user section with a password hash. It stays gitignored, and those secrets are not copied into the docs.

### D003 — Migration sources stay local

`migration-source/` is read-only and gitignored. It is not served from `public/` and not deployed.

### D012 — CMS is local until GitHub and Cloudflare exist

Sveltia is configured against GitHub `marcinch2004/ultrakrew`. Sign-in is Chromium’s “Work with Local Repository” on this machine, or a personal access token against that repository. The UI language follows the browser; field labels are Polish. Editors do not see collection or backend settings. Cloudflare Pages and R2 are still required to publish from `/admin/` to the live site. Set `backend.base_url` only if a Worker is added later.

## Approved

### D004 — Keep live URLs, and add the missing pager

Keep `/{slug}/` for posts and pages, `/` for the homepage, and 301 `/homepage/` to `/`. Keep category, tag, author, and `/blog/page/{n}/` URLs because they are public. Render a pager; the current theme has none, so pages 2–4 are reachable only by URL.

Do not invent redirects for `/{year}/{month}/{day}/{slug}/`. Production returns 404 for the sampled URL.

### D005 — Leave unpublished entries out

Do not publish private post 1 (`hello-world`, titled "Pierwszy wspólny trening"), draft post 1312, or empty draft page 1020.

### D006 — One gallery model

Represent galleries as ordered images on the entry. PhotoSwipe replaces Envira. The homepage shows the native galleries updated on 3 December 2026, checked against the live page, rather than also emitting the older Envira logo galleries. NextGEN `kiedy-start` is a legacy copy of photos already in uploads. Keep those files in the local archive and omit them from R2 unless a published entry still points at them.

### D007 — Unique titles, Polish language

Each page gets its own title and description. The document language becomes `pl`. This changes the current HTML, where every page is titled `ultrakrew`, described by one sentence, and marked `en-GB`.

### D008 — Support and analytics stay owner-controlled

The bank account and the copy button stay. Buy Me a Coffee is not part of the site. On 11 December 2026 the owner confirmed that the account number remains the only payment control. GA4 loads only after the choice in D018. The WordPress theme loads the same measurement ID with no banner.

### D009 — External products stay external

GoKrew remains an external app. `/aplikacja/` remains its terms and privacy page. `razemwgore.ultrakrew.pl` is out of scope.

### D010 — Stale copy is preserved

`/o-nas/` still describes seven winter editions and totals as of 1 December 2022, while the homepage describes the eleventh winter edition and different counters. The migration copies both. Editors update them later.

### D013 — Editorial images use a descriptive object key

A migrated photograph is stored under `uploads/{entry}/{name}`. The name comes from the alt text, then a readable file name, then a short caption, then the section or the entry. A Facebook id or camera name is not kept. A file used by more than one entry lives under `uploads/wspolne/`. Photographs wider than 1600px are stored as a smaller derivative of the same format. On 11 December 2026 the missing sized file `rozpiska-800x161.png` was dropped. The post keeps its featured image, `uploads/spotkaj-nas-na-trasie/ultra-rozpiska.jpg`.

### D014 — Homepage dates and logos are fields

The route start and finish are date fields on the home page. The map badges and the date range under the title are formatted from those dates. The edition field keeps the slogan only. Partner and patron logos are ordered lists of image and name. The story heading for the current edition stays in the article, above its poster. Counter labels, the words Start and Meta, and the logo-section headings stay in the template. The WordPress importer is unchanged; running it again would overwrite these fields.

### D011 — Local work continues without Cloudflare

R2, the media domain `media.ultrakrew.pl`, the auth worker, and GitHub deploy are specified with placeholders. Remote tests are pending until credentials exist. The full media upload waits for a successful small R2 publishing test. D017 records where `media.ultrakrew.pl` actually points.

### D015 — Legal text is Markdown, and the template builds the contents

Statute, regulations, and the GoKrew terms are Markdown headings and lists. Sveltia edits those with its own heading and list styles. The public page keeps the current sizes: a prose chapter is the smaller heading, a statute paragraph is the quiet 1.05rem heading, a nested list is lower-alpha. The contents column is not stored in the article. Depth 2 links the chapters. The GoKrew page and the statute set `tocDepth: 3`, so each chapter is a label and the paragraphs are the links. A third-level ordered list is lower-roman. A post lead is a plain-text field, not a class in the body.

### D016 — The copy button stays, and the opening sentence still waits

Recorded from the owner on 11 December 2026, after the 10 December critique of the public site. The same day the owner declined wplacam.ngo. The research note stays in `docs/wplacam-ngo.md`. Do not embed it.

“Kopiuj”, the account number, the piggy bank, and “Daj siłę” stay. No second payment control.

The regulations title is „Regulamin”. Point III follows the homepage run, 4–10 January 2027. The blood-collection window in point I is 1 December 2026–31 January 2027, from the edition poster. O nas keeps the 1 December 2022 litres in that sentence and separates the national editions from the association account. The desktop counter row fits in the first screen. The two CMS test posts are removed.

The opening blood sentence is the homepage field `openingBlood`. Clearing that field restores the slogan and the dates alone.

### D017 — media.ultrakrew.pl stays on the old site

Recorded from the owner on 11 December 2026. The domain exists and still serves the old Ultrakrew site. Do not point it at R2 for tests. Published photographs stay on `https://pub-fc546896f5ae47e4be2ad1335aa2eb1d.r2.dev`. A later cutover waits until this domain no longer serves that site.

### D018 — GA4 loads only after Akceptuję

Accepted by the owner on 11 December 2026. The choice is stored on the device in `localStorage` under `ultrakrew-pomiar` (`akceptuje` or `odrzuca`). After Akceptuję the page injects gtag for `G-983C021M3S` and counts visits and opened pages. Ad storage, ad user data, ad personalisation, and Google signals stay off. Odrzucam leaves the script out and deletes `_ga` and `_ga_*`. The bottom panel shows two equal buttons, Akceptuję and Odrzucam, and the sentence „Liczymy odwiedziny i otwarte strony. Odbiorcą jest Google. Zgodę możesz wycofać w stopce.” After the choice, that sentence sits in the footer beside „Pomiar odwiedzin”, which opens the panel again.

## Still open

`ultrakrew.pl` stays on WordPress for now. `media.ultrakrew.pl` stays on the old site (D017). Buy Me a Coffee stays out, and wplacam.ngo stays declined. The account number and “Kopiuj” stay (D016). No text beyond the truncated build instruction was provided, so the written plan is the scope. The website has no privacy page of its own. `/aplikacja/` is the GoKrew document. D018 covers the measurement sentence and the choice.
