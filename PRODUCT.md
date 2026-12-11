# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences arrive at the same public site and stay equal. None of them leads the others.

- A person who can join the winter coast passage (4–10 January 2027), running or walking, or a summer event.
- A person anywhere in Poland who can give blood under the slogan ULTRAKREW.
- A person who transfers money to the association's mBank account.

The homepage speaks to all three at once. Kilometres, litres, and people are one sentence, not three campaigns.

## Product Purpose

Ultrakrew is a registered association in Gdańsk. The public site promotes honorary blood donation and outdoor activity, and it carries the winter and summer Ultrakrew campaigns.

The site succeeds when the action is legible: the route, the numbers, the photographs, and Asia's story. Joining, giving blood, and paying can follow from that. The site has no single conversion button.

## Positioning

The mechanism is one exchange a neighbouring blood-donation page, running club, or charity landing page could not truthfully copy: kilometres along the Polish Baltic coast, litres of blood, and the people who give them are the same act. The winter passage is 550 km for the 171 units of plasma Asia received. An ultra distance, and an ultra dose.

## Operating Context

The winter campaign walks or runs the whole Polish Baltic shoreline, about 550 km of beach, regardless of weather. The eleventh winter edition is 4–10 January 2027. Summer events include "Powitanie Lata" on the Vistula Spit. "Razem w górę" lives on a separate site, `razemwgore.ultrakrew.pl`, and is out of scope.

Blood collection under the slogan ULTRAKREW happens across Poland, not only on the route. The action began with Jacek's promise to Asia after clinicians at Uniwersyteckie Centrum Kliniczne in Gdańsk brought her back. Family and friends, runners and non-runners, joined him. The line that still governs the campaign is "Każdy ma swój krwiobieg".

Editors update the site in Sveltia, without Git. `ultrakrew.pl` still points at WordPress. This host is not the public site yet.

## Capabilities and Constraints

The published content, Polish language, live public URLs, and current behaviour stay. Posts and pages use `/{slug}/`. The homepage is `/`. `/homepage/` redirects to `/`.

The homepage keeps the route dates, the counters (26 694 litres, 170 000 people, 5 500 kilometres), the photo gallery, the partner and patron rows, and the mBank account `61 1140 2004 0000 3102 7724 0348` with the copy button. There is no Buy Me a Coffee link. wplacam.ngo was declined. Do not add a second payment control.

The footer keeps the mission, the address Gen. Kazimierza Sosnkowskiego 1C/8, 80-041 Gdańsk, `mail@ultrakrew.pl`, phone 534 106 539, KRS 0000700359, REGON 36857218000000, and NIP 5833269214.

Legal pages stay quieter than the homepage. The blog is the campaign archive, not a lifestyle magazine. `/polityka-prywatnosci/` is the privacy notice for this website. `/aplikacja/` holds the terms and privacy policy of the external GoKrew app. GoKrew itself stays external.

Regulamin, the privacy notice, and statut are documents editors change in Sveltia. They are Markdown in `src/content/pages/regulamin.md`, `src/content/pages/polityka-prywatnosci.md`, and `src/content/pages/statut.md`, in the pages collection’s markdown body. Routes that are not documents stay in code: the blog archive and its pager, category, tag, and author indexes, the 404, and the site chrome.

`/regulamin/` is titled „Regulamin”. Point III follows the homepage run, 4–10 January 2027. The blood-collection window in point I is 1 December 2026–31 January 2027, from the edition poster. `/o-nas/` still describes seven winter editions and the totals as of 1 December 2022, in the same sentence as the litres. The national editions have no financial collection and participation is free; the mBank line in the footer is the association’s account. The homepage describes the eleventh winter edition and different counters. Do not invent a new sum to reconcile them.

The site does not load Google Analytics. Visit counts stay in Cloudflare, which already delivers the pages. D020.

## Brand Commitments

The name is Ultrakrew. The slogan "Każdy ma swój krwiobieg" stays. The voice is direct and collective. Asia's story and Jacek's promise stay in the archive, but they are not the lead and must not be prominent on the homepage. The group photograph is the proof of scale.

The public already recognizes the current graphic dress. The work is to modernize that dress, not to replace it. Confirmed by the owner on 10 December 2026.

Red and coral stay as they are. The two-tone heart stays too: coral `#E04A38` on one side, blue `#5CBFE8` / `#6cc6ea` on the other. The heart, the existing coast-map SVG, and the campaign poster are the identity. The map file is `uploads/homepage/mapa-ultrakrwi.svg`: the stepped blue shore, the clouds, and the coral markers. That drawing stays. It is not replaced by a geographic coastline. An animated version of this same map is coming, so the layout keeps this graphic and leaves it able to move.

The group photograph already on the homepage, `uploads/homepage/poznaj-nas-transparent.webp`, is the one that shows the scale. It stays that picture. The map's blue continues straight into that photograph, the way the current page does: no white gap, the same `#6cc6ea` field.

These looks are refused: a generic blood-donation NGO, a clinic, a running app, a CSR page, a red cross, a blood drop used as new ornament, a cream ground with a serif, black with neon, a fitness dashboard, and any world that drops the red, the coral, the heart, the map, or the poster. Rubik and the current uppercase headings are not commitments. A new typeface has to sit in this dress.

## Evidence on Hand

Homepage copy, counters, route dates, gallery, partner logos, and patron marks live in `src/content/pages/homepage.md`. Photographs are on R2 under descriptive keys. The association facts are in `src/data/site.ts`.

Do not invent testimonials, extra totals, press quotes, a donation processor, or a registration flow the site does not have. Joining is told in prose. There is no signup form.

## Product Principles

- Kilometres, litres, and people stay one sentence.
- The action is legible before it asks for anything. There is no primary conversion button.
- The existing map SVG and the group photograph carry the action. Asia's story stays in the record and off the opening.
- The public record stays: content, URLs, the quieter legal pages, and the campaign archive.
- The two-tone heart is the mark. The site does not borrow the costume of a clinic, a charity, or a sports app.
