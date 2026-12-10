# Project status

Updated: 10 December 2026, after the 9 December WXR was imported.

## Current phase

Phase 5 is done. The published posts and pages are in the content collections. A published post on Cloudflare Pages, and the bulk media upload, are still ahead. Do not upload the WordPress archive yet.

## Completed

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
- The phone menu wraps onto its own row under the logo. The open state is `flex: 1 0 100%` on a wrapping header bar.
- Draft post `proba-galerii` with three gallery images on `pub-fc546896f5ae47e4be2ad1335aa2eb1d.r2.dev`. Each URL returned the image. The post stays unpublished. `przyklad-schematu` is unchanged.
- Phase 5 importer. 34 published posts and 8 published pages are written. The WordPress blog page is accounted for as the existing `/blog/` archive and is not a content file. Legal pages keep HTML. The report is `docs/content-migration-report.md`. One referenced file is missing: `uploads/2016/12/rozpiska-800x161.png`.

## In progress

- Phase 4: a published post once Cloudflare Pages exists.
- Phase 7: the visual rebuild of the imported pages.

## Remaining

- Phase 4: publish one post after Cloudflare Pages exists. Public hostname target remains `media.ultrakrew.pl`. Do not bulk-upload media.
- Phase 6: media manifest and R2 upload, after the one-post remote proof.
- Phase 7: the full visual rebuild. The shell uses the logo, colours, Rubik, menu, and footer facts. It is not the finished design.
## Known issues

- No Buy Me a Coffee URL was provided. The bank account and copy button are on the homepage.
- GA4 stays unloaded.
- The imported pages use the current shell. The finished homepage, team, and legal layouts are still Phase 7.
- The blog lists the imported posts, ten per page.
- `/homepage/` is a meta refresh in local preview. Cloudflare Pages uses `public/_redirects` for the 301.
- Node 22.13 cannot run this Astro version. Use 22.24.0 from `.nvmrc`.
- `/admin/` cannot publish to the live site until Cloudflare Pages exists. Current sign-in is Chromium’s “Work with Local Repository”. Token sign-in uses a PAT on `marcinch2004/ultrakrew`. Images upload to the R2 bucket `ultrakrew-media`.
- The CMS chrome language follows the browser, not a config option. Field labels are Polish regardless.

## Blockers

- Cloudflare and GitHub credentials before any remote CMS, R2, or deploy test.
- Buy Me a Coffee URL, if that button is required later.
- A decision to load GA4, and how consent should work.

## Tests performed

- `npm run check` (Astro check, slug check, and CMS-config check) on Node 22.24.0, after the import.
- `node --test scripts/migration/convert.test.mjs`: 7 passed.
- `npm run migrate` accounted for 34 posts and 9 pages.
- Browser pass of `/`, `/blog/`, `/blog/page/2/`, the Adam Małysz post, and `/regulamin/`, including a contents link. The route map SVG was served from `/media/uploads/`.
- `npm run build` includes `/admin/` and `/admin/config.yml`.
- Playwright: 5 passed after the import, including the blog archive and pager, a category and author archive, and `/admin/` serving Sveltia.
- Browser pass of `/admin/` at desktop and phone widths: title CMS — Ultrakrew, no config-validation error, “Work with Local Repository” and “Sign In Using Access Token”, no collection-configuration UI. Chrome language followed the browser (English here; Polish under Playwright `pl-PL`). Field labels in the served config are Polish.

## Tests still required

- A published post and a Cloudflare Pages deploy. The gallery on draft `proba-galerii` is in place; the three image URLs responded.
- Playwright coverage of a post gallery and a legal page in the browser suite. The blog pager is covered.

## Next recommended action

Phase 7, the visual rebuild, can start from the imported pages. Leave the WordPress archive in the local media folder. Keep `proba-galerii` and `przyklad-schematu` as drafts. Phase 6 waits for the one-post remote proof.
