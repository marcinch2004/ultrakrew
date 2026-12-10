# Project status

Updated: 9 December 2026, after a set of gallery images reached R2 from Sveltia.

## Current phase

Phase 4 is in progress. Several images uploaded from Sveltia are in the bucket. Putting them on one entry’s gallery field, a published post, and Cloudflare Pages are still ahead. Do not upload the WordPress archive yet.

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

## In progress

- Phase 4: one gallery field on an entry, using the images already in R2.

## Remaining

- Phase 4: a gallery field on one entry, then a published post once Cloudflare Pages exists. Public hostname target remains `media.ultrakrew.pl`. Do not bulk-upload media.
- Phase 5: import the 9 December WXR. The homepage body is still a placeholder. The draft post `przyklad-schematu` is a schema fixture and must stay unpublished.
- Phase 6: media manifest and R2 upload, after the one-post remote proof.
- Phase 7: the full visual rebuild. The shell uses the logo, colours, Rubik, menu, and footer facts. It is not the finished design.
## Known issues

- No Buy Me a Coffee URL was provided. The bank account and copy button are on the homepage.
- GA4 stays unloaded.
- Menu links other than blog point at pages that 404 until the content migration.
- The blog lists no posts yet. The pager appears once there are more than ten published posts.
- `/homepage/` is a meta refresh in local preview. Cloudflare Pages uses `public/_redirects` for the 301.
- Node 22.13 cannot run this Astro version. Use 22.24.0 from `.nvmrc`.
- `/admin/` cannot publish to the live site until Cloudflare Pages exists. Current sign-in is Chromium’s “Work with Local Repository”. Token sign-in uses a PAT on `marcinch2004/ultrakrew`. Images upload to the R2 bucket `ultrakrew-media`.
- The CMS chrome language follows the browser, not a config option. Field labels are Polish regardless.

## Blockers

- Cloudflare and GitHub credentials before any remote CMS, R2, or deploy test.
- Buy Me a Coffee URL, if that button is required later.
- A decision to load GA4, and how consent should work.

## Tests performed

- `npm run check` (Astro check, slug check, and CMS-config check) on Node 22.24.0.
- `npm run build` includes `/admin/` and `/admin/config.yml`.
- Playwright: 5 passed, including `/admin/` serving Sveltia and the collection fields in `config.yml`.
- Browser pass of `/admin/` at desktop and phone widths: title CMS — Ultrakrew, no config-validation error, “Work with Local Repository” and “Sign In Using Access Token”, no collection-configuration UI. Chrome language followed the browser (English here; Polish under Playwright `pl-PL`). Field labels in the served config are Polish.

## Tests still required

- A gallery field on an entry, a published post, and a Cloudflare Pages deploy. Several images uploaded from Sveltia are already in R2.
- The importer's count check against all 34 posts and 9 pages.
- Playwright coverage of a real post, a gallery, and the pager once content exists.

## Next recommended action

Add those R2 images to one entry’s gallery field in Sveltia. Leave the WordPress archive in the local media folder. Phase 5, the WXR importer, can start after that gallery is on an entry.
