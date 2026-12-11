# Implementation plan

Phase 1 is complete and approved. The Astro foundation from Phase 2 is in the repository. The 9 December export has been imported.

The build instruction received with this project ends mid-sentence in the frontend phase. This plan covers the phases that were fully stated. If the owner sends the rest, add it here before Phase 2.

## Phase 1 — Discovery and audit

Done. Documents: `docs/migration-audit.md`, `docs/content-inventory.md`, `docs/url-inventory.csv`, `docs/media-audit.md`, this plan, plus the standing project docs.

**Gate.** Passed on 9 December 2026. The owner accepted D004–D011 and this plan.

## Phase 2 — Project foundation

Done. Astro 7.4 static site, TypeScript, SCSS, the posts and pages collections, layouts, archive routes, the `/homepage/` redirect, local `./media` serving, and Playwright coverage of the shell. The lockfile is present. Commit it when a commit is requested.

Node `>=22.23.4` is required. `.nvmrc` pins `22.24.0`.

## Phase 3 — Sveltia CMS

Done. `/admin/` loads Sveltia with Polish field labels that match the posts and pages schemas. Collection configuration is not shown in the editing UI. Publishing to the live site still needs GitHub, the auth worker, Cloudflare Pages, and R2; those limits are in `docs/architecture.md` and decision D012.

## Phase 4 — R2 and authentication

Prepare the bucket, `media.ultrakrew.pl`, CORS, a restricted token, and the Worker auth flow from the current Sveltia R2 documentation. Secrets stay out of the repository.

**Gate.** Passed on 10 December 2026 for desktop: an editor signed in with a token on `ultrakrew.marcinch2004-cfc.workers.dev/admin/`, published a post, and saw its R2 photographs on that host. On 11 December 2026 the same admin’s token form was checked at 390px: it fits, and no post was saved. `media.ultrakrew.pl` stays on the old site (D017); tests keep the `r2.dev` host. Sign-in without a personal access token is `docs/cms-auth-plan.md`. Do not upload the full archive as a dump; Phase 6 uploads the referenced files.

## Phase 5 — Content migration

Done. `npm run migrate` reads the 9 December WXR. It preserves Polish text, dates, slugs, categories, and tags, converts simple HTML to Markdown, and keeps HTML for the statute, regulations, and GoKrew legal page. Featured images, galleries, localhost URLs, and internal links are resolved. The private post, both drafts, and the pending thumbnail stay out. `--dry-run` prints the report without writing. A file edited by hand is left in place unless `--force` is set. The report accounts for all 34 published posts and 9 published pages. The blog page is the existing archive route, not a content file.

## Phase 6 — Media migration

Done. `npm run migrate:media` plans the upload. `npm run migrate:media -- --upload` sends the files and rewrites content URLs. The report is `docs/media-migration-report.md`. Names follow D013. The sized file `rozpiska-800x161.png` was dropped on 11 December 2026. Unused originals stay in the local archive.

## Phase 7 — Frontend

Done. The imported pages use the campaign layout: homepage route and counters, photo and logo galleries in PhotoSwipe, blog teasers with a visible pager, article neighbours, team and support cards, and a contents toggle on the legal pages.

Rebuild the audited pages:

- Homepage with the campaign story, counters, route illustration, copy-account button, photo gallery, partners, and patronage.
- Blog archive with category filters, teasers, and a visible pager at 10 posts per page.
- Article pages with date, title, body, gallery, and previous/next links.
- Team, support, about, calendar contest, statute, regulations, and GoKrew legal pages.
- Contact details and the public bank account.
- Facebook and other real outbound links, without tracking parameters.
- Donation: the bank account, plus Buy Me a Coffee once the owner supplies the URL. The received instruction stops at that phrase.

Use semantic HTML, the existing palette and logo, and PhotoSwipe for galleries. Keep client JavaScript to the counter, the copy button, the menu, and the gallery. Verify the pages in a browser, at desktop and mobile widths, before calling the phase done.

## Tests

Playwright covers the homepage, a post with several images, the blog pager, a legal page, and the support copy button. Content validation checks that every published source entry has a destination or an explicit report line. Remote CMS and R2 cases stay listed as not run until credentials exist.

## Suggested order after approval

Phase 2, then a thin vertical slice: one real post, one gallery, and the homepage layout, readable with local media. Then Phase 3's local CMS config, Phase 5's importer, and the rest of Phase 7. Phase 4 and Phase 6 wait on credentials and on the one-post remote proof.
