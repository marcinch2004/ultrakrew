import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeCdata } from './wxr.mjs';
import {
  enviraOrder,
  htmlToMarkdown,
  importState,
  isHomepageScaffold,
  rewriteUrl,
  sizeFromBuffer,
  stamp,
} from './convert.mjs';

test('joins WordPress CDATA splits', () => {
  const raw = '<![CDATA[foo]]]]><![CDATA[>bar]]>';
  assert.equal(decodeCdata(raw), 'foo]]>bar');
});

test('rewrites internal, homepage, and Facebook URLs', () => {
  assert.equal(rewriteUrl('https://ultrakrew.pl/o-nas/'), '/o-nas/');
  assert.equal(rewriteUrl('https://ultrakrew.pl/homepage/'), '/');
  assert.equal(rewriteUrl('https://ultrakrew.pl'), '/');
  assert.equal(
    rewriteUrl('https://www.facebook.com/Ultrakrew/?fbclid=abc&utm_source=x'),
    'https://www.facebook.com/Ultrakrew/',
  );
  assert.equal(rewriteUrl('mailto:mail@ultrakrew.pl'), 'mailto:mail@ultrakrew.pl');
});

test('keeps Envira photo order', () => {
  assert.deepEqual(enviraOrder('a:2:{i:12;i:924;i:2;i:100;'), ['100', '924']);
});

test('converts a paragraph, a full-size image, and an emoji', () => {
  const html = [
    '<p>Cześć <strong>świecie</strong></p>',
    '<img alt="🏆" src="https://static.xx.fbcdn.net/images/emoji.php/v9/tbe/1/16/1f3c6.png">',
    '<figure class="wp-block-image"><img src="https://ultrakrew.pl/wp-content/uploads/2024/12/photo-800x600.jpg" alt="Bieg" class="wp-image-5"/></figure>',
  ].join('');
  const notes = { missing: new Set(), localhost: 0, emoji: 0, featuredDuplicates: 0, enviraSkipped: [], enviraExpanded: 0 };
  const ctx = {
    attachments: new Map([['5', { file: '2024/12/photo.jpg', alt: 'Ze zbioru' }]]),
    envira: new Map(),
    exists: (key) => key === 'uploads/2024/12/photo.jpg',
    size: () => ({ width: 1200, height: 800 }),
    featuredId: '',
    inlineGalleries: false,
    gallery: [],
    notes,
  };
  const { markdown } = htmlToMarkdown(html, ctx);
  assert.match(markdown, /Cześć \*\*świecie\*\*/);
  assert.match(markdown, /🏆/);
  assert.match(markdown, /!\[Bieg\]\(\/media\/uploads\/2024\/12\/photo\.jpg\)/);
  assert.equal(notes.emoji, 1);
  assert.equal(notes.missing.size, 0);
});

test('moves a gallery block onto the entry and drops the featured duplicate', () => {
  const html = [
    '<figure class="wp-block-gallery">',
    '<figure class="wp-block-image"><img src="https://ultrakrew.pl/wp-content/uploads/2024/12/a-800x600.jpg" class="wp-image-9"/><figcaption>Podpis</figcaption></figure>',
    '</figure>',
    '<img src="https://ultrakrew.pl/wp-content/uploads/2024/12/a.jpg" class="wp-image-9"/>',
  ].join('');
  const notes = { missing: new Set(), localhost: 0, emoji: 0, featuredDuplicates: 0, enviraSkipped: [], enviraExpanded: 0 };
  const ctx = {
    attachments: new Map([['9', { file: '2024/12/a.jpg', alt: 'Adam' }]]),
    envira: new Map(),
    exists: () => true,
    size: () => ({ width: 10, height: 20 }),
    featuredId: '9',
    inlineGalleries: false,
    gallery: [],
    notes,
  };
  const { markdown, gallery } = htmlToMarkdown(html, ctx);
  assert.equal(gallery.length, 1);
  assert.equal(gallery[0].image, 'uploads/2024/12/a.jpg');
  assert.equal(gallery[0].caption, 'Podpis');
  assert.equal(gallery[0].alt, 'Adam');
  assert.doesNotMatch(markdown, /uploads\/2024\/12\/a\.jpg/);
  assert.equal(notes.featuredDuplicates, 1);
});

test('refuses a hand edit and accepts a clean import', () => {
  const stamped = stamp('---\ntitle: Test\nslug: test\n---\n\nTreść\n');
  assert.equal(importState(stamped), 'clean');
  assert.equal(importState(stamped.replace('Treść', 'Zmiana')), 'edited');
  assert.equal(isHomepageScaffold('---\n\nPełna treść strony głównej zostanie przywrócona z dotychczasowej witryny w następnym etapie prac.\n'), true);
});

test('reads a one-pixel PNG', () => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );
  assert.deepEqual(sizeFromBuffer(png), { width: 1, height: 1 });
});
