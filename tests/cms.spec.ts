import { expect, test } from '@playwright/test';

test.use({ locale: 'pl-PL' });

const schemaFields = [
  'title',
  'date',
  'slug',
  'excerpt',
  'featuredImage',
  'featuredImageAlt',
  'gallery',
  'categories',
  'tags',
  'seoTitle',
  'seoDescription',
  'draft',
  'author',
  'layout',
  'edition',
  'openingBlood',
  'route',
  'start',
  'finish',
  'partners',
  'patrons',
  'counters',
  'bloodLitres',
  'people',
  'kilometres',
  'bankAccount',
  'lead',
  'tocDepth',
  'body',
];

test('admin serves Sveltia with Polish fields matching the collections', async ({ page }) => {
  const html = await page.goto('/admin/');
  expect(html?.ok()).toBeTruthy();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.locator('script[src*="sveltia-cms"]')).toHaveCount(1);
  await expect(page.locator('body')).not.toContainText('etapie 3');

  const configResponse = await page.request.get('/admin/config.yml');
  expect(configResponse.ok()).toBeTruthy();
  const yaml = await configResponse.text();
  expect(yaml).toContain('app_title: CMS — Ultrakrew');
  expect(yaml).toContain('label: Tytuł');
  expect(yaml).toContain('label: Galeria');
  expect(yaml).toContain('label: Liczniki');
  expect(yaml).toContain('media_folder: /media');
  expect(yaml).toContain('cloudflare_r2:');
  expect(yaml).toMatch(/media_libraries:\n\s+default:\s+false/);
  expect(yaml).not.toMatch(/secret_access_key/i);
  for (const name of schemaFields) {
    expect(yaml, `config.yml should define ${name}`).toMatch(new RegExp(`name:\\s*${name}(?![A-Za-z])`));
  }

  await expect(page.getByText(/lokalnym repozytorium|local repository/i)).toBeVisible({
    timeout: 30000,
  });
});
