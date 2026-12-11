# Project context

Ultrakrew is a Polish registered association in Gdańsk. It promotes voluntary blood donation and outdoor activity, and it runs the winter and summer Ultrakrew campaigns plus the separate GoKrew mobile app.

The public site is [https://ultrakrew.pl](https://ultrakrew.pl). It runs WordPress 6.9 on Cyberfolks, with the custom theme `ultrakrew-new`. Email hosting stays as it is and is outside this project.

## Goal

Replace WordPress, PHP, and MySQL with a static site that editors can update without Git, a code editor, or the Cloudflare dashboard. Keep the published content, the public URLs that are actually live, the association's identity, and the historical record.

The original build instruction received on 9 December 2026 stops in the middle of the frontend-phase sentence, at the words "Support or donation links, including Buy Me a". Requirements after that sentence were not in the message. Ask for the remainder before treating the later scope as closed.

## What is in the workspace

```text
migration-source/
  index.php                         standard WordPress bootstrap
  wordpress-export.xml/
    ultrakrew.WordPress.2026-12-09.xml   source of record, generated 19:11 UTC
    ultrakrew.WordPress.2026-12-03.xml   previous export, 250 items
  database/
    marcin2_ultrakrew-ok.csv        partial phpMyAdmin CSV, staging site
  wp-content/
    themes/ultrakrew-new/           the only real theme
    plugins/                        seven plugins, listed in the audit
    uploads/                        2016–2026 media, about 144 MiB
    gallery/                        legacy NextGEN files, about 4.4 MiB
    cache/                          generated page cache, not a content source
```

`.gitignore` already excludes `migration-source/`, dependencies, build output, and env files.

## Authoritative facts

- Production permalinks are `/{slug}/`. The homepage is `/`. `/homepage/` returns 301 to `/`.
- A date-based URL such as `/2016/11/15/{slug}/` returns 404. The CSV permalink setting `/%year%/%monthnum%/%day%/%postname%/` describes the staging database, not production.
- The CSV `siteurl` is `https://test.ultrakrew.pl`. That host does not resolve. Its plugin list is empty and its taxonomy tables contain two rows. Do not migrate content from it.
- The 9 December WXR matches the live post and page sitemaps exactly: 34 posts and 9 pages.
- The 9 December export adds seven attachments and updates the homepage and the Envira gallery `home` relative to the 3 December export.
- The live HTML language is `en-GB`. The visible content is Polish.
- Every checked public page uses the title `ultrakrew` and one shared meta description from the theme.
- Google Analytics 4 measurement ID `G-983C021M3S` loads from the WordPress theme. No consent banner is present there. The new site does not load it. Visit counts stay in Cloudflare (D020).
- Support on the site is the public mBank account `61 1140 2004 0000 3102 7724 0348`, with a copy button. There is no Buy Me a Coffee link in the content. wplacam.ngo was declined (D016).
- `https://razemwgore.ultrakrew.pl/` is a separate site. GoKrew is an external app; the page `/aplikacja/` holds its terms and privacy policy.

## Public identity to preserve

- Logo: two-tone heart, `#E04A38` and `#5CBFE8`, inline SVG in the theme header and footer.
- Type: Rubik 400 and 700, loaded from Google Fonts.
- Theme colours: primary `#6cc6ea`, primary text `#1E9ED2`, secondary `#e04a38`, black `#060606`, gray `#455A64`.
- Footer: mission statement, address Gen. Kazimierza Sosnkowskiego 1C/8, 80-041 Gdańsk, `mail@ultrakrew.pl`, phone 534 106 539, KRS 0000700359, REGON 36857218000000, NIP 5833269214, and the bank account.
- Navigation: Wesprzyj akcję, blog, nasz team, Dokumenty (Regulamin, Statut, Aplikacja), O nas, Konkurs kalendarzowy 2027.

## Tooling

Astro 7.4 requires Node.js `>=22.23.4`. `.nvmrc` pins `22.24.0`. Run `nvm use` in this directory before `npm run dev`. The earlier default on this machine, Node 22.13, cannot start Astro.

Cloudflare, GitHub, R2, and the CMS worker credentials are not in the workspace. Local implementation can proceed with documented placeholders. Remote upload, authentication, and deployment tests stay marked untested until those credentials exist.
