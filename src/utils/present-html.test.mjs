import assert from 'node:assert/strict';
import test from 'node:test';
import { presentHome, presentLegal, presentProse, presentSupport, presentTeam } from './present-html.mjs';

const home = `
<p>04.01 Start</p>
<p>10.01 Meta</p>
<p><img src="/media/map.svg" alt="Mapa ultrakrwi"></p>
<p><img src="/media/banner.webp" alt=""></p>
<h2>Poznaj nas</h2>
<p>Akcja <a href="https://razemwgore.ultrakrew.pl/">Razem w górę</a>.</p>
<p><img src="/media/a.jpg" alt=""></p>
<p><img src="/media/b.jpg" alt=""></p>
<p><img src="/media/c.jpg" alt=""></p>
<h3>Jedenasta edycja</h3>
<p><img src="/media/edition.jpg" alt="Edycja"></p>
<h2>Dlaczego to robimy?</h2>
<p>Jest kilka powodów.</p>
`;

test('homepage photographs use the smaller web files', () => {
  const banner =
    'https://pub-fc546896f5ae47e4be2ad1335aa2eb1d.r2.dev/uploads/homepage/poznaj-nas-transparent.webp';
  const photo =
    'https://pub-fc546896f5ae47e4be2ad1335aa2eb1d.r2.dev/uploads/homepage/poznaj-nas-i-dolacz-do-akcji-2.jpeg';
  const presented = presentHome(`
    <p><img src="https://pub-fc546896f5ae47e4be2ad1335aa2eb1d.r2.dev/uploads/homepage/mapa-ultrakrwi.svg" alt="Mapa ultrakrwi"></p>
    <p><img src="${banner}" alt="Grupa"></p>
    <h2>Poznaj</h2>
    <p><img src="${photo}" alt=""></p>
    <p><img src="${photo}" alt=""></p>
    <p><img src="${photo}" alt=""></p>
  `);
  assert.ok(presented);
  assert.match(presented.route, /width="972"/);
  assert.match(presented.route, /height="300"/);
  assert.match(presented.story, /fetchpriority="high"/);
  assert.match(presented.story, /poznaj-nas-transparent-w960\.webp 960w/);
  assert.match(presented.story, /fetchpriority="low"/);
  assert.match(presented.story, /href="[^"]*poznaj-nas-i-dolacz-do-akcji-2-w960\.webp"/);
  assert.match(presented.story, /data-pswp-width="960"/);
  assert.match(presented.story, /data-pswp-height="1280"/);
});

test('homepage splits the route map from the story gallery', () => {
  const presented = presentHome(home);
  assert.ok(presented);
  assert.match(presented.route, /alt="Mapa ultrakrwi"/);
  assert.doesNotMatch(presented.route, /event-date/);
  assert.doesNotMatch(presented.route, /04\.01/);
  assert.match(presented.story, /section-banner/);
  assert.match(presented.story, /alt="Zdjęcie"/);
  assert.match(presented.story, /class="story"/);
  assert.match(presented.story, /class="photo-gallery"/);
  assert.match(presented.story, /href="\/media\/a\.jpg"/);
  assert.match(presented.story, /alt="Poznaj nas, zdjęcie 1"/);
  assert.match(presented.story, /<h2>Dlaczego to robimy\?<\/h2>/);
  assert.match(presented.story, /class="edition-poster"/);
  assert.match(presented.story, /edition-poster-copy[\s\S]*<h3>Jedenasta edycja<\/h3>[\s\S]*edition\.jpg/);
});

test('team profiles become named cards', () => {
  const html = presentTeam(`
    <h2>Ultrakrew team</h2>
    <p><img src="/media/jacek.png" alt=""></p>
    <h4>Jacek</h4>
    <p>Biegacz.</p>
    <p><img src="/media/marzena.png" alt=""></p>
    <p>OLYMPUS DIGITAL CAMERA</p>
    <h4>Marzena</h4>
    <p>W górach.</p>
  `);
  assert.match(html, /<h2>Ultrakrew team<\/h2>/);
  assert.match(html, /class="team-member"/);
  assert.match(html, /alt="Jacek"/);
  assert.match(html, /<figcaption>OLYMPUS DIGITAL CAMERA<\/figcaption>/);
  assert.match(html, /alt="Marzena"/);
});

test('support page splits the account card from the contact card', () => {
  const html = presentSupport(`
    <h2>Daj siłę</h2>
    <p><img src="/media/pig.svg" alt=""></p>
    <h4>Nasze konto:</h4>
    <p><strong>mBank</strong>: 12 3456</p>
    <h4>Skontaktuj się z nami</h4>
    <p><a href="mailto:mail@ultrakrew.pl">mail@ultrakrew.pl</a></p>
    <p><img src="/media/man.svg" alt=""></p>
  `);
  assert.ok(html);
  assert.match(html.title, /Daj siłę/);
  assert.match(html.account, /Nasze konto:/);
  assert.match(html.account, /content-figure/);
  assert.doesNotMatch(html.account, /Skontaktuj/);
  assert.match(html.contact, /mailto:mail@ultrakrew.pl/);
  assert.match(html.contact, /man\.svg/);
});

test('a prose run of photos becomes one gallery and a single photo stays a figure', () => {
  const html = presentProse(`
    <p>Relacja.</p>
    <p><img src="/media/one.jpg" alt="Start"></p>
    <p>Dzień drugi.</p>
    <p><img src="/media/two.jpg" alt=""></p>
    <p><img src="/media/three.jpg" alt=""></p>
    <p><img src="/media/four.jpg" alt=""></p>
  `);
  assert.match(html, /class="content-figure"/);
  assert.match(html, /alt="Start"/);
  assert.match(html, /class="photo-gallery"/);
  assert.match(html, /alt="Zdjęcie 1"/);
  assert.match(html, /three\.jpg/);
  assert.equal(html.match(/photo-gallery/g)?.length, 1);
});

test('a legal contents list uses chapters, or paragraphs when asked', () => {
  const html = `
    <h2>Cele i założenia biegu</h2>
    <p>Treść.</p>
    <h2>Organizatorzy</h2>
    <h3>§ 1. Postanowienia ogólne</h3>
    <h2>Polityka prywatności</h2>
    <h3>§ 1. Dane</h3>
  `;
  const chapters = presentLegal(html, 2);
  assert.match(chapters.html, /id="cele-i-zalozenia-biegu"/);
  assert.match(chapters.toc, /href="#tresc"/);
  assert.match(chapters.toc, /Cele i założenia biegu/);
  assert.doesNotMatch(chapters.toc, /Postanowienia ogólne/);

  const paragraphs = presentLegal(html, 3);
  assert.match(paragraphs.toc, /class="toc-label"/);
  assert.match(paragraphs.toc, /Organizatorzy/);
  assert.match(paragraphs.toc, /href="#1-postanowienia-ogolne"/);
  assert.match(paragraphs.toc, /Polityka prywatności/);
});

test('a lead that repeats the first paragraph keeps the link inside that paragraph', () => {
  const lead = 'Do startu Ultrakrew "Każdy ma swój Krwiobieg" zostało mniej niż 99 dni.';
  const html = presentProse(
    `<p>Do startu <a href="https://www.facebook.com/Ultrakrew/">Ultrakrew "Każdy ma swój Krwiobieg"</a> zostało mniej niż 99 dni.</p>`,
    '',
    lead,
  );
  assert.match(html, /<p class="dek">/);
  assert.match(html, /href="https:\/\/www.facebook.com\/Ultrakrew\/"/);
  const curly = presentProse(
    `<p>Do startu <a href="https://www.facebook.com/Ultrakrew/">Ultrakrew “Każdy ma swój Krwiobieg”</a> zostało mniej niż 99 dni.</p>`,
    '',
    lead,
  );
  assert.match(curly, /<p class="dek">/);
});
