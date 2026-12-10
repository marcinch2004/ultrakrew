import assert from 'node:assert/strict';
import test from 'node:test';
import {
  allocateKey,
  chooseStem,
  collectReferences,
  isOpaqueStem,
  normalizeKey,
  planObjects,
  resolveSourceKey,
  slugify,
} from './media-names.mjs';

test('folds Polish and drops a photo credit', () => {
  assert.equal(slugify('Mapa ultrakrwi'), 'mapa-ultrakrwi');
  assert.equal(slugify('Szpital UCK / fot: Facebook'), 'szpital-uck');
  assert.ok(slugify('Krwiodawcy to jest dla was mamy sto dwadzieścia koszulek sportowych ultrakrwi').length <= 50);
});

test('treats Facebook ids and readable names differently', () => {
  assert.equal(isOpaqueStem('83756236_2420536938257234_1527958753268203520_n'), true);
  assert.equal(isOpaqueStem('unnamed'), true);
  assert.equal(isOpaqueStem('muszynianka'), false);
  assert.equal(isOpaqueStem('uk-koszulka'), false);
});

test('prefers alt text, then a readable file name, then the section', () => {
  assert.deepEqual(
    chooseStem({ alt: 'Mapa ultrakrwi', filename: 'ultrakrew-notext-2023.svg', caption: '', section: '', role: 'body' }),
    { stem: 'mapa-ultrakrwi', namedBy: 'alt' },
  );
  assert.equal(
    chooseStem({ alt: '', filename: 'muszynianka.jpg', caption: '', section: 'Partnerzy', role: 'body' }).namedBy,
    'filename',
  );
  assert.equal(
    chooseStem({
      alt: '',
      filename: '83756236_2420536938257234_1527958753268203520_n.jpeg',
      caption: '',
      section: 'Poznaj nas',
      role: 'body',
    }).stem,
    'poznaj-nas',
  );
});

test('keeps WordPress size variants pointed at the full-size file', () => {
  const files = new Set(['uploads/2016/12/rozpiska.png']);
  assert.equal(
    resolveSourceKey('uploads/2016/12/rozpiska-800x161.png', (key) => files.has(key)),
    'uploads/2016/12/rozpiska.png',
  );
  assert.equal(resolveSourceKey('uploads/2016/12/missing-800x161.png', () => false), null);
});

test('ignores an image that is already on R2 and names a shared file once', () => {
  const text = `---
title: Test
slug: test
featuredImage: https://pub-example.r2.dev/uploads/gotowe.webp
featuredImageAlt: Gotowe
---

![Muszynianka](/media/uploads/2023/06/muszynianka.jpg)
`;
  const refs = collectReferences(text);
  assert.equal(refs.length, 1);
  assert.equal(normalizeKey(refs[0].raw), 'uploads/2023/06/muszynianka.jpg');
  const objects = planObjects([
    { slug: 'homepage', refs: [{ ...refs[0], sourceKey: 'uploads/2023/06/muszynianka.jpg' }] },
    {
      slug: 'wsparcie',
      refs: [{ raw: 'uploads/2023/06/muszynianka.jpg', sourceKey: 'uploads/2023/06/muszynianka.jpg', role: 'body', alt: '', caption: '', section: '' }],
    },
  ]);
  assert.equal(objects.length, 1);
  assert.equal(objects[0].objectKey, 'uploads/wspolne/muszynianka.jpg');
});

test('numbers files that would otherwise share a name', () => {
  const used = new Set();
  assert.equal(allocateKey(used, 'homepage', 'galeria', '.jpeg'), 'uploads/homepage/galeria.jpeg');
  assert.equal(allocateKey(used, 'homepage', 'galeria', '.jpeg'), 'uploads/homepage/galeria-2.jpeg');
});
