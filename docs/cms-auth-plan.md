# CMS sign-in without a token

Recorded 11 December 2026. The editor should open the deployed `/admin/` and sign in with GitHub. They should not paste a personal access token. Local **Work with Local Repository** stays as it is on a window at least 400×300. Below that, Chrome will not open the folder picker, and `public/admin/index.html` keeps the click from failing silently. The token button remains the phone path until this plan’s GitHub sign-in exists.

## Current sign-in

`public/admin/config.yml` sets `auth_methods: [token]` and leaves `base_url` unset, so OAuth does not go to Netlify. Remote sign-in is **Sign In Using Access Token** with a fine-grained PAT (Contents: read and write) on `marcinch2004/ultrakrew`. The R2 secret is a separate prompt inside Fotografie and is not part of this plan.

GitHub client-side PKCE is not available. The supported replacement is an OAuth client we run. [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) is that client: a Cloudflare Worker and a GitHub App installed only on this repository. [Sveltia CMS Additions](https://sveltiacms.app/docs/backends/github) is the newer wizard and also covers editors who have no GitHub account. This plan does not adopt it. The need here is GitHub sign-in without a pasted token.

## Order

The Worker has to answer before `base_url` is set. A config change first would send the editor to a host that does not exist.

1. Deploy the authenticator to the existing Cloudflare account. Note the Worker origin.
2. Register a GitHub App. The callback is `{worker origin}/callback`. Install the app on `marcinch2004/ultrakrew` only, with access to that repository. Contents needs read and write, the same scope as today's token. Do not ask for every repository the owner can see.
3. Put `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` on the Worker. The secret is a Worker secret, not a file in this repository. Set `ALLOWED_DOMAINS` to `ultrakrew.marcinch2004-cfc.workers.dev`. Add `ultrakrew.pl` only when `/admin/` is served from that host. Local sign-in does not use this Worker.
4. Then, in `public/admin/config.yml`, set `base_url` to the Worker origin and `auth_methods` to `[oauth, token]`. Token stays until the proof below passes, so a bad app does not lock the owner out. Copy the same origin into `.env.example` as `SVELTIA_AUTH_URL`. The admin page reads `base_url`, not that variable.
5. Proof, on the deployed `/admin/`, in a private window: **Sign in with GitHub**, authorize the app, open the collections, save one existing entry without changing its public text, and see the commit on `main`. No token is pasted. Repeat once at a phone width. The R2 secret prompt may still appear when a photograph is chosen. That is expected.

## After the proof

Drop `token` from `auth_methods` only when the owner says the PAT button should go. Record the Worker origin in `docs/decisions.md` and `docs/project-status.md`. Do not point `media.ultrakrew.pl` at R2 as part of this work (D017).
