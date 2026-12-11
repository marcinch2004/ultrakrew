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
  await expect(page.getByRole('heading', { level: 2, name: 'Startuje 10 zimowa edycja Ultrakrwi' })).toBeVisible();
  await expect(page.getByRole('link', { name: '2', exact: true })).toBeVisible();
  await page.goto('/blog/page/2/');
  await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  await page.goto('/category/bieg/');
  await expect(page.getByRole('heading', { level: 1, name: 'bieg' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Wspólne zdjęcie krwiodawców' })).toBeVisible();
  await page.goto('/author/jacek/');
  await expect(page.getByRole('heading', { level: 1, name: 'jacek' })).toBeVisible();
});

test('homepage shows the route, the gallery, and the partners', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('04.01').first()).toBeVisible();
  await expect(page.getByText('10.01').first()).toBeVisible();
  await expect(page.getByText('550 kilometrów dla ratowania życia, 04-10 stycznia 2027')).toBeVisible();
  await expect(page.locator('.opening-blood')).toHaveText(
    'Krew na hasło ULTRAKREW można oddać od 1 grudnia 2026 do 31 stycznia 2027.',
  );
  await expect(page.getByText('przebiegniętych w GoKrew')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Zima' })).toBeVisible();
  await expect(page.getByText('04.01–10.01.2027')).toBeVisible();
  await expect(page.getByText('Świnoujście, plaża na granicy')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Razem w górę' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Powitanie Lata' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'regulaminem' })).toHaveAttribute('href', '/regulamin/');
  await expect(
    page.getByText(
      'Bieg trwa od 4 do 10 stycznia 2027. Meta jest 10 stycznia. Zbiórka krwi na hasło ULTRAKREW trwa od 1 grudnia 2026 do 31 stycznia 2027.',
    ),
  ).toBeVisible();
  const map = page.getByRole('img', { name: 'Mapa ultrakrwi' });
  await expect(map).toBeVisible();
  await expect(map).toHaveAttribute('width', '972');
  await expect(map).toHaveAttribute('height', '300');
  const banner = page.getByRole('img', { name: 'Grupa uczestników Ultrakrwi' });
  await expect(banner).toBeVisible();
  await expect(banner).toHaveAttribute('srcset', /poznaj-nas-transparent-w480\.webp 480w/);
  await expect(banner).toHaveAttribute('fetchpriority', 'high');
  await expect(page.locator('.photo-gallery img').first()).toHaveAttribute('srcset', /w480\.webp 480w/);
  await expect(page.locator('.photo-gallery a').nth(1)).toHaveAttribute('href', /poznaj-nas-i-dolacz-do-akcji-2-w960\.webp/);
  await expect(page.getByText('litrów zebranej krwi')).toBeVisible();
  await expect(page.locator('.photo-gallery img')).toHaveCount(13);
  await expect(page.getByRole('heading', { name: 'Partnerzy:' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Patronat honorowy:' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Saltus' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Mieczysław Struk, Marszałek Województwa Pomorskiego' })).toBeVisible();
  await expect(page.locator('.logo-grid img')).toHaveCount(25);
});

test('a post shows its gallery and neighbouring posts', async ({ page }) => {
  await page.goto('/adam-malysz-ambasadorem-ultrakrwi/');
  await expect(page.getByRole('heading', { level: 1, name: 'Adam Małysz Ambasadorem Ultrakrwi' })).toBeVisible();
  await expect(page.locator('.photo-gallery img')).toHaveCount(1);
  await expect(page.getByRole('link', { name: /Nowszy:/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Starszy:/ })).toBeVisible();
});

test('the skip link moves focus below the header', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 2000));
  await page.getByRole('link', { name: 'Przejdź do treści' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const clearOfHeader = await page.evaluate(() => {
    const main = document.querySelector('main');
    const header = document.querySelector('.site-header');
    if (!main || !header) return false;
    return main.getBoundingClientRect().top >= header.getBoundingClientRect().bottom - 1;
  });
  expect(clearOfHeader).toBe(true);
  await page.goto('/regulamin/');
  expect(await page.locator('[id="tresc"]').count()).toBe(1);
});

test('the regulations page lists its contents', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/regulamin/');
  const contents = page.getByRole('button', { name: 'Spis treści' });
  await expect(contents).toBeVisible();
  await contents.click();
  await expect(page.getByRole('link', { name: 'Cele i założenia biegu' })).toBeVisible();
});

test('the support page can copy the bank account', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/wsparcie/');
  await expect(page.getByRole('heading', { name: 'Daj siłę' })).toBeVisible();
  const copy = page.getByRole('button', { name: 'Kopiuj' });
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Numer skopiowany. Wklej go w przelewie.');
  await expect(copy).toHaveAttribute('data-copied', 'true');
  await expect(page.getByRole('status')).toBeHidden({ timeout: 6000 });
  await expect(copy).not.toHaveAttribute('data-copied');
  await expect(copy).toBeVisible();
  await expect(page.getByRole('link', { name: 'mail@ultrakrew.pl' }).first()).toBeVisible();
});

test('the site does not load Google Analytics', async ({ page }) => {
  const google: string[] = [];
  page.on('request', (request) => {
    if (/google|doubleclick|gstatic/i.test(request.url())) google.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Ultrakrew' })).toBeVisible();
  await expect(page.locator('#pomiar')).toHaveCount(0);
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Polityka prywatności' }).first()).toHaveAttribute(
    'href',
    '/polityka-prywatnosci/',
  );
  expect(google).toEqual([]);
  await page.goto('/blog/');
  expect(google).toEqual([]);
});

test('the privacy page states that Cloudflare counts visits', async ({ page }) => {
  await page.goto('/polityka-prywatnosci/');
  await expect(page.getByRole('heading', { level: 1, name: 'Polityka prywatności' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Statystyki odwiedzin' })).toBeVisible();
  await expect(page.getByText('Stowarzyszenie Ultrakrew, ul. Gen. Kazimierza Sosnkowskiego 1C/8')).toBeVisible();
  await expect(
    page.getByText('Nie korzystamy z Google Analytics ani dodatkowych skryptów śledzących odwiedzających.'),
  ).toBeVisible();
  await expect(page.getByText('G-983C021M3S')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'uodo.gov.pl' })).toHaveAttribute('href', 'https://uodo.gov.pl/');
  await expect(page.getByRole('link', { name: 'politykę prywatności i regulamin' })).toHaveAttribute(
    'href',
    '/aplikacja/',
  );
});

test('unknown addresses use the site layout', async ({ page }) => {
  const response = await page.goto('/nie-ma-takiej-strony/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Nie znaleziono strony' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'ultrakrew', exact: true })).toBeVisible();
});
