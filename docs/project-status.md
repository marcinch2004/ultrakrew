# Project status

Updated: 11 December 2026. Referenced photographs are on R2 under descriptive keys. `ultrakrew.pl` still points at WordPress.

## Current phase

Phase 6 is done for the files published entries use. Do not point `ultrakrew.pl` at this host yet. `media.ultrakrew.pl` and CMS sign-in without a personal access token are still open.

## Completed

- Accessibility pass, 10 December 2026. The skip link focuses the content below the sticky header. Legal pages keep one `id="tresc"`. The copy control announces its result and keeps the label "Kopiuj". The group photograph has a name. Homepage type sizes and the two extra radii are recorded in `DESIGN.md`.
- Phase 1 audit, accepted by the owner on 9 December 2026. Decisions D004–D011 are approved.
- Astro 7.4 static project with TypeScript, SCSS, and the package lockfile.
- Content collections `posts` and `pages`, with filename/slug checking.
- Layouts for the homepage, pages, posts, and the blog archive.
- Routes for `/`, `/blog/`, category, tag, and author archives, plus a 404.
- Redirect from `/homepage/` to `/`, and a Cloudflare `_redirects` rule for a real 301.
- Local editorial files in `./media`, served at `/media` in dev and preview, excluded from the build and from Git.
- Sveltia at `/admin/` with Polish field labels matching the collection schema. Collection configuration is hidden from the editing UI. D012 records the publishing limits.
- Playwright tests for the homepage, the homepage redirect, the blog, a category archive, the 404, and the CMS admin page.
- `npm run check` passes, including a CMS-config check against the schema. `npm test` is the browser suite.
- Phase 7 visual rebuild. The homepage has the route dates, counters, story, photo gallery, and logo rows. Blog teasers show a category and a pager. Posts link to the neighbouring entries. Team and support pages use the coast band. Legal pages keep a contents toggle. Galleries open in PhotoSwipe.
- Draft post `proba-galerii` with three gallery images on `pub-fc546896f5ae47e4be2ad1335aa2eb1d.r2.dev`. Each URL returned the image. The post stays unpublished. `przyklad-schematu` is unchanged.
- Phase 5 importer. 34 published posts and 8 published pages are written. The WordPress blog page is accounted for as the existing `/blog/` archive and is not a content file. Legal pages keep HTML. The report is `docs/content-migration-report.md`. One referenced file is missing: `uploads/2016/12/rozpiska-800x161.png`.
- Phase 4 publishing proof, 10 December 2026. A post created in Sveltia on `ultrakrew.marcinch2004-cfc.workers.dev/admin/` is visible there with its R2 photographs.
- Phase 6 media migration. 99 referenced files uploaded to `ultrakrew-media` with descriptive keys. Content URLs point at `r2.dev`. Report: `docs/media-migration-report.md`. `uploads/2016/12/rozpiska-800x161.png` is still missing. On 10 December 2026 `origin/main` (`f716a8a`) already contained that rewrite, and `ultrakrew.marcinch2004-cfc.workers.dev` served the homepage and a post from those keys.
- Homepage route dates and the partner and patron logos are fields. D014. The edition slogan stays a field; the date range under the title is composed from the route dates. Counters are unchanged.
- Legal pages and the remaining WordPress classes in prose are Markdown. The contents list is built from headings. D015. Twelve older posts keep their opening sentence in a `lead` field.

## In progress

- Nothing in the written plan. `media.ultrakrew.pl` and CMS sign-in without a token are open, and `ultrakrew.pl` stays on WordPress.

## Remaining

- `media.ultrakrew.pl` and a CMS sign-in that does not need a personal access token.

## Known issues

- Critique F1 still waits (D016): the opening blood sentence. The regulations title is „Regulamin 2019”. O nas keeps the 1 December 2022 litres in that sentence, and the national editions are separate from the association’s mBank account. On a wide window up to 900px tall, the counter row and its labels fit in the first screen. “Kopiuj” stays until that pass replaces it with wplacam.ngo. The support page keeps the piggy bank and “Daj siłę”.
- The CMS test posts `test-sveltie` and `test2-sveltia-online` are removed.
- No Buy Me a Coffee URL was provided. That button is not the payment control.
- GA4 stays unloaded.
- The blog lists the imported posts, ten per page.
- `/homepage/` is a meta refresh in local preview. Cloudflare turns that page into a `/homepage/` redirect, so `public/_redirects` only lists `/homepage` without the slash. A second `/homepage/` line fails the deploy. `/admin/` is not in `_redirects`: a 200 rewrite to `index.html` makes Cloudflare redirect `/admin/` to itself.
- Node 22.13 cannot run this Astro version. Use 22.24.0 from `.nvmrc`.
- Sign-in on the deployed `/admin/` is a GitHub personal access token. “Work with Local Repository” stays on localhost. Images upload to the R2 bucket `ultrakrew-media`.
- The CMS chrome language follows the browser, not a config option. Field labels are Polish regardless.

## Blockers

- wplacam.ngo URL and placement, when the deferred P1 pass starts. Buy Me a Coffee stays out.
- A decision to load GA4, and how consent should work.

## Tests performed

- `npm run check` (Astro check, slug check, and CMS-config check) on Node 22.24.0, after the import.
- `node --test scripts/migration/convert.test.mjs`: 7 passed.
- `npm run migrate` accounted for 34 posts and 9 pages.
- Browser pass of `/`, `/blog/`, `/blog/page/2/`, the Adam Małysz post, and `/regulamin/`, including a contents link. The route map SVG was served from `/media/uploads/`.
- `npm run build` includes `/admin/` and `/admin/config.yml`.
- Playwright: 9 passed after the visual rebuild, including the homepage gallery and partners, a post gallery with neighbouring links, the regulations contents toggle, the support copy button, the blog pager, and `/admin/`.
- Browser pass of `/admin/` at desktop and phone widths: title CMS — Ultrakrew, no config-validation error, “Work with Local Repository” and “Sign In Using Access Token”, no collection-configuration UI. Chrome language followed the browser (English here; Polish under Playwright `pl-PL`). Field labels in the served config are Polish.
- Owner check on 10 December 2026: a post published from the deployed Sveltia is visible on `ultrakrew.marcinch2004-cfc.workers.dev` with its photographs.

## Tests still required

- Phone publishing was not part of the 10 December check.

## Next recommended action

Leave the opening blood sentence and the wplacam.ngo replacement until the owner starts that pass. The copy button stays. `media.ultrakrew.pl` can replace the `r2.dev` host later. CMS sign-in without a personal access token is still open. Keep `ultrakrew.pl` on WordPress.
