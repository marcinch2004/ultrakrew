# Ultrakrew agent guide

Ultrakrew is a Polish association site moving from WordPress to a static Astro site. Read this file, then the document that matches the task.

## Current gate

Phase 6 is done: referenced photographs are on R2 under descriptive keys, and the content URLs are rewritten locally. Do not point `ultrakrew.pl` at this host yet. Read `docs/project-status.md` before choosing the next task.

## Read before working

- Continuing the project, checking what is done, or choosing the next task: `docs/project-status.md`
- Why the project exists and which sources are authoritative: `docs/project-context.md`
- Proposed structure, content model, and infrastructure: `docs/architecture.md`
- What to build, in order: `docs/implementation-plan.md`
- A decision, a deviation, or an open owner question: `docs/decisions.md`
- Content counts, posts, pages, and galleries: `docs/content-inventory.md`
- Public URLs: `docs/url-inventory.csv`
- Media files and what to upload: `docs/media-audit.md`
- Findings, risks, and the recommended strategy: `docs/migration-audit.md`

## Project skills

- Auditing, challenging, or improving the public UI or UX (layout, hierarchy, art direction, accessibility): `.cursor/skills/autonomous-design-director/SKILL.md`

## Sources

Use `migration-source/wordpress-export.xml/ultrakrew.WordPress.2026-12-09.xml` as the content source of record. The production site at `https://ultrakrew.pl` is the visual and URL reference. The CSV in `migration-source/database/` is a partial staging export; use it only as supporting evidence.

Leave `migration-source/` unchanged. It is gitignored and must stay out of Git, out of `public/`, and out of the production deploy. Author emails, password hashes, and session data from that directory stay out of committed files.

## Stack

Astro static output, TypeScript, Content Collections, Sveltia CMS, SCSS, PhotoSwipe, Playwright, GitHub, Cloudflare Pages, R2, and a Cloudflare Worker for CMS authentication. Keep the editorial workflow inside Sveltia. A missing Cloudflare or GitHub credential blocks only the remote test it belongs to; local work continues with placeholders.

## Local browser (Linux)

Chromium installed via snap runs sandboxed and cannot start the Impeccable browser host. Use [Google Chrome](https://www.google.com/chrome/) (`.deb`, not snap) for Impeccable Live, captures, and URL scans.

Point Impeccable at that binary with `browser` in `.impeccable/config.local.json` (git-excluded on this machine) or the `IMPECCABLE_BROWSER` environment variable. Playwright in `npm test` is separate; it bundles its own Chromium.

## After a milestone

Update `docs/project-status.md`. Record a new architectural choice in `docs/decisions.md`. Keep these documents short enough that the next session can trust them instead of repeating the audit.
