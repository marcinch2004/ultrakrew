import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { convertLegalDocument, legalHtmlToMarkdown, legalPlainText, repairSection } from './legal-markdown.mjs';

test('restores a section sign that was saved as an ampersand', () => {
  assert.equal(repairSection('& 14'), '§ 14');
  assert.equal(repairSection('&amp; 14'), '§ 14');
  const markdown = legalHtmlToMarkdown('<h3 class="wp-block-heading section-label quiet">&amp; 14</h3>');
  assert.equal(markdown, '### § 14');
});

test('drops the WordPress contents column and keeps a nested list', () => {
  const html = `
    <div class="wp-block-columns">
      <div class="wp-block-column toc-container">
        <p><a href="#cele">Cele</a></p>
      </div>
      <div class="wp-block-column">
        <h2 class="wp-block-heading section-heading" id="cele"><strong>Cele</strong></h2>
        <h3 class="section-label quiet">§ 7</h3>
        <ol class="wp-block-list">
          <li>Celem jest:
            <ol style="list-style-type:lower-alpha" class="wp-block-list">
              <li>Działanie na rzecz kultury</li>
              <li>Krzewienie ruchu</li>
            </ol>
          </li>
        </ol>
        <h4 class="wp-block-heading">Statut przyjęto uchwałą w dniu 8 października 2017 r.</h4>
      </div>
    </div>`;
  const markdown = legalHtmlToMarkdown(html);
  assert.match(markdown, /^## Cele\n\n### § 7/);
  assert.match(markdown, /1\. Celem jest:\n\n   1\. Działanie na rzecz kultury\n   2\. Krzewienie ruchu/);
  assert.match(markdown, /^Statut przyjęto uchwałą w dniu 8 października 2017 r\.$/m);
  assert.doesNotMatch(markdown, /wp-block|Cele<\/a>|style=/);
});

test('turns broken lines of numbered points into a list and drops the repeated title', () => {
  const html = `
    <h2 class="section-heading" id="Do-gory">Regulamin i polityka prywatności aplikacji „GoKrew”</h2>
    <h2 class="section-heading">REGULAMIN APLIKACJI GOKREW</h2>
    <p>1. &nbsp;Zbiórka krwi.<br>Godzina startu – 08.00<br>2. Start na plaży.<br>3.Szczegółowa trasa.</p>
    <p id="koniec"><strong>§ 13. Postanowienia końcowe</strong></p>
    <p><a href="#Do-gory">Wróć do góry strony</a></p>`;
  const markdown = legalHtmlToMarkdown(html);
  assert.doesNotMatch(markdown, /polityka prywatności aplikacji/i);
  assert.match(markdown, /^## REGULAMIN APLIKACJI GOKREW/m);
  assert.match(markdown, /1\. Zbiórka krwi\. Godzina startu – 08\.00\n2\. Start na plaży\.\n3\. Szczegółowa trasa\./);
  assert.match(markdown, /^### § 13\. Postanowienia końcowe$/m);
  assert.doesNotMatch(markdown, /Wróć do góry/);
});

test('keeps a link and writes toc depth into front matter', () => {
  const source = `---
title: Aplikacja
layout: legal
---

<p>Konto na <a href="mailto:gokrew@ultrakrew.pl">gokrew@ultrakrew.pl</a>.</p>
`;
  const converted = convertLegalDocument(source, { tocDepth: 3 });
  assert.match(converted, /^tocDepth: 3$/m);
  assert.match(converted, /\[gokrew@ultrakrew\.pl\]\(mailto:gokrew@ultrakrew\.pl\)/);
});

test('the published legal pages keep their sentences', () => {
  const pages = [
    ['src/content/pages/regulamin.md', undefined],
    ['src/content/pages/statut.md', undefined],
    ['src/content/pages/aplikacja.md', 3],
  ];
  for (const [file, tocDepth] of pages) {
    const source = fs.readFileSync(path.resolve(file), 'utf8');
    if (!source.includes('wp-block-')) {
      assert.doesNotMatch(source, /wp-block-|section-heading|section-label/);
      assert.match(source, /^## /m);
      continue;
    }
    const converted = convertLegalDocument(source, { tocDepth });
    assert.equal(legalPlainText(converted), legalPlainText(source));
    assert.doesNotMatch(converted, /wp-block-|section-heading|section-label|style=/);
    if (file.endsWith('statut.md')) {
      assert.match(converted, /1\. Celem stowarzyszenia jest:\n\n   1\. Działanie na rzecz kultury fizycznej/);
      assert.match(converted, /^### § 14$/m);
      assert.match(converted, /^Statut przyjęto uchwałą/m);
      assert.doesNotMatch(converted, /^#### /m);
    }
    if (file.endsWith('aplikacja.md')) {
      assert.match(converted, /^tocDepth: 3$/m);
      assert.doesNotMatch(converted, /Regulamin i polityka prywatności aplikacji/);
      assert.match(converted, /^## REGULAMIN APLIKACJI GOKREW$/m);
      assert.match(converted, /^### § 13\. Postanowienia końcowe$/m);
    }
    if (file.endsWith('regulamin.md')) {
      assert.match(converted, /1\. Zbiórka krwi w całym kraju/);
      assert.match(converted, /^## I\. Cele i założenia biegu$/m);
    }
  }
});
