import { expect, test } from '@playwright/test';

test('homepage uses Polish and the public association facts', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Ultrakrew');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.getByRole('heading', { level: 1, name: 'Ultrakrew' })).toBeVisible();
  await expect(page.getByText('61 1140 2004 0000 3102 7724 0348').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'blog' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kopiuj' })).toBeVisible();
  await expect(page.getByText('Przykład schematu')).toHaveCount(0);
});

test('old homepage path resolves to the front page', async ({ page }) => {
  await page.goto('/homepage/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Ultrakrew' })).toBeVisible();
});

test('blog and a preserved category archive render', async ({ page }) => {
  await page.goto('/blog/');
  await expect(page).toHaveTitle('Blog — Ultrakrew');
  await expect(page.getByRole('link', { name: 'Startuje 10 zimowa edycja Ultrakrwi' })).toBeVisible();
  await expect(page.getByRole('link', { name: '2', exact: true })).toBeVisible();
  await page.goto('/blog/page/2/');
  await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  await page.goto('/category/bieg/');
  await expect(page.getByRole('heading', { level: 1, name: 'bieg' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Wspólne zdjęcie krwiodawców' })).toBeVisible();
  await page.goto('/author/jacek/');
  await expect(page.getByRole('heading', { level: 1, name: 'jacek' })).toBeVisible();
});

test('unknown addresses use the site layout', async ({ page }) => {
  const response = await page.goto('/nie-ma-takiej-strony/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Nie znaleziono strony' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'ultrakrew', exact: true })).toBeVisible();
});
