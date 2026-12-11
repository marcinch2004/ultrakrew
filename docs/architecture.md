# Architecture

Approved by the project owner on 9 December 2026. The stack below is the one to build.

## Shape

Astro builds a static site. Content lives in Markdown content collections. Editorial photographs and downloadable files live in Cloudflare R2 and are referenced by URL. Sveltia CMS commits content changes to GitHub, which triggers Cloudflare Pages. A Cloudflare Worker authenticates editors. Small brand files, the logo, icons, and the route illustration stay in the repository.

```text
src/
  assets/            brand and design files only
  components/
  layouts/
  pages/
  content/
    posts/
    pages/
  styles/
  utils/
public/
  admin/             Sveltia CMS
  brand/
scripts/
  migration/
tests/
docs/
migration-source/    read-only, gitignored, never copied into public/
```

Local development reads `./media` at `/media` when `PUBLIC_MEDIA_BASE_URL` is `/media`. That folder is gitignored and is not copied into the production build. Published fields hold the public R2 URL. That host is the `r2.dev` address in the CMS config. `media.ultrakrew.pl` still serves the old site (D017).

## Content model

Two collections are enough.

**posts.** Title, publication date, slug, excerpt, body, featured image, featured image alt, gallery images with captions, categories, tags, optional SEO title, optional SEO description, and draft status. Slugs stay equal to the current WordPress slugs so `/{slug}/` keeps working.

**pages.** The same editorial fields, plus a `layout` value: `home`, `team`, `support`, `legal`, or `default`. The homepage counters (26 694 litres, 170 000 people, 5 500 km), the edition slogan, the route dates, the partner and patron logos, and the bank account are fields on the home page, so an editor can change them without a code change. The route dates also fill the line under the title. The edition heading in the story stays in the article, above its poster. A post may carry a plain-text `lead`, drawn above the body.

Legal pages (`/statut/`, `/regulamin/`, `/aplikacja/`) are Markdown. The template builds the contents list from headings. `tocDepth` 2 lists chapters; 3 lists the paragraphs under each document title. Nested lists stay nested in Markdown.

Galleries are ordered lists of image, alt, and caption on the entry that displays them. PhotoSwipe presents them. Envira and NextGEN do not survive as systems.

The classic menu is data in the layout, matching the live menu. Ignore the stale `wp_navigation` block.

## URLs

| Current URL | New URL |
| --- | --- |
| `/` | `/` |
| `/homepage/` | 301 to `/` |
| `/{post-slug}/` | same |
| `/{page-slug}/` | same |
| `/blog/`, `/blog/page/{n}/` | same, with a visible pager |
| `/category/{slug}/`, `/tag/{slug}/`, `/author/{slug}/` | same thin archives, because they are in the sitemap |
| `/{year}/{month}/{day}/{slug}/` | no redirect; production already returns 404 |

Titles become unique: the entry title plus the site name. The shared theme description is replaced by an excerpt or an explicit SEO description. The document language becomes `pl`.

## Media

Upload original photographs and current logo files to R2. Leave WordPress-generated `-WxH` files, NextGEN thumbnails, and `*_backup` files in the local archive and out of R2. Prepare web-sized derivatives for large originals during the media migration, without upscaling. Record every file in a manifest: source path, original public URL, R2 key, public URL, byte size, status.

Do not assume Astro image optimization can fetch R2 at build time. Prefer known width and height on each image and ordinary `<img>` tags pointed at the public media host. Confirm that choice when the first R2 object is readable.

## CMS and deploy

Sveltia at `/admin/`, with Polish field labels. The chrome of the CMS follows the browser language; Polish is bundled. Editors see the fields above. Collection, backend, and media settings stay in `public/admin/config.yml` and are not shown in the editing UI.

Media uploads go to R2 through Sveltia's Cloudflare R2 integration. Local-repository sign-in is Git only (Markdown). Images are a second connection: the Access Key ID lives in `public/admin/config.yml`; after login the Secret Access Key is typed inside the Select Image dialog on Fotografie (“Enter your Secret Access Key for Fotografie”), or later under Settings → Media. It stays in the browser. Sveltia does not show a separate popup when a file is chosen. Git media is disabled so files cannot land in `./media` by mistake. Do not upload the WordPress archive until one test image is readable from the public media host.

The GitHub backend is `marcinch2004/ultrakrew`. On this machine, Chromium **Work with Local Repository** still works. Remote CMS sign-in is a fine-grained GitHub PAT (Contents: read and write) via **Sign In Using Access Token**. Sign-in without that token is `docs/cms-auth-plan.md`: a Cloudflare Worker and a GitHub App, then `backend.base_url`.

Secrets stay in worker and project environment variables, with empty placeholders in `.env.example`. `SVELTIA_AUTH_URL` is a reminder only; the worker URL has to be copied into `backend.base_url` in the CMS config.

A published CMS change commits Markdown and deploys the site. That path is blocked until a GitHub repository, Cloudflare Pages, and R2 exist. Images in `./media` are gitignored, so they would not ship with a Git commit even if GitHub existed.

## What this site will not include

WordPress comments, user accounts, the password material in the CSV, Akismet, the page cache, the SCSS compiler plugin, and the GoKrew application itself. `razemwgore.ultrakrew.pl` remains a separate host.

GSAP is unnecessary for the current pages. The homepage counters and the account-copy button are small scripts. Add GSAP only for an interaction that CSS cannot express.
