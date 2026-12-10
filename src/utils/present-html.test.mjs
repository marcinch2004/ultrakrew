import assert from 'node:assert/strict';
import test from 'node:test';
import { presentHome, presentProse, presentSupport, presentTeam } from './present-html.mjs';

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
<h2 id="section-1">Dlaczego to robimy?</h2>
<p>Jest kilka powodów.</p>
<h4>Partnerzy:</h4>
<p><img src="/media/logo-a.jpg" alt="Saltus"></p>
<p><img src="/media/logo-b.jpg" alt=""></p>
<h4>Patronat honorowy:</h4>
<p><img src="/media/crest.jpg" alt="Gdańsk"></p>
`;

test('homepage splits the route, the story gallery, and the logo rows', () => {
  const presented = presentHome(home);
  assert.ok(presented);
  assert.match(presented.route, /event-date--start/);
  assert.match(presented.route, /event-date--finish/);
  assert.match(presented.route, /alt="Mapa ultrakrwi"/);
  assert.match(presented.story, /section-banner/);
  assert.match(presented.story, /class="story"/);
  assert.match(presented.story, /class="photo-gallery"/);
  assert.match(presented.story, /href="\/media\/a\.jpg"/);
  assert.match(presented.story, /alt="Poznaj nas, zdjęcie 1"/);
  assert.match(presented.story, /id="section-1"/);
  assert.doesNotMatch(presented.story, /logo-a/);
  assert.match(presented.partners, /Partnerzy:/);
  assert.match(presented.partners, /class="logo-grid"/);
  assert.match(presented.partners, /alt="Saltus"/);
  assert.match(presented.partners, /Patronat honorowy:/);
  assert.doesNotMatch(presented.partners, /photo-gallery/);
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
