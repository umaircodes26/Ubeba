import { expect, test } from '@playwright/test';
import { policies, recipes, routes } from '../src/routes.js';

test('every public route and its local assets render without browser errors', async ({
  page,
  baseURL,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400)
      failures.push(response.status() + ' ' + response.url());
  });
  const hrefs = new Set();
  for (const path of Object.keys(routes)) {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator('main h1')).toBeVisible();
    if (path !== '/') await expect(page).toHaveTitle(routes[path] + ' · Ubeba');
    const layout = await page.evaluate(async () => {
      await document.fonts.ready;
      const images = [...document.images];
      images.forEach((img) => (img.loading = 'eager'));
      const decoded = await Promise.allSettled(
        images.map((img) => img.decode()),
      );
      return {
        broken: decoded
          .map((result, i) =>
            result.status === 'rejected' ? images[i].src : null,
          )
          .filter(Boolean),
        overflowing: document.documentElement.scrollWidth > innerWidth + 1,
        hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.href),
      };
    });
    expect(layout.broken, path).toEqual([]);
    expect(layout.overflowing, path).toBe(false);
    layout.hrefs.forEach((href) => hrefs.add(href));
  }
  for (const href of hrefs) {
    const url = new URL(href);
    if (url.origin !== new URL(baseURL).origin) continue;
    expect(Object.hasOwn(routes, url.pathname.replace(/\/$/, '') || '/')).toBe(
      true,
    );
  }
  expect(failures).toEqual([]);
  await page.goto('/missing-page');
  await expect(
    page.getByRole('heading', { name: 'Page not found.' }),
  ).toBeVisible();
});

test('product pricing, cart edits, checkout, and order history', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/our-ube');
  await page.getByText('200g', { exact: true }).click();
  await expect(page.locator('[data-product-bundle] img')).toHaveAttribute(
    'src',
    '/assets/pouch-200g.webp',
  );
  await expect(page.locator('[data-price]')).toHaveText('£24.99');
  await page.getByRole('link', { name: 'Product details' }).click();
  await expect(page.getByRole('radio', { name: '200g' })).toBeChecked();
  await page.getByText('1kg', { exact: true }).click();
  await expect(page.locator('[data-variant]')).toContainText('Demo price');
  await expect(page.locator('[data-price]')).toHaveText('£79.99');
  await page.getByText('300g', { exact: true }).click();
  await expect(page.locator('[data-price]')).toHaveText('£36.99');
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.locator('[data-price]')).toHaveText('£73.98');
  await page.getByText('Taste and Texture Profile', { exact: true }).click();
  await expect(page.getByText(/smooth and creamy when mixed/i)).toBeVisible();
  await page.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(page.getByRole('status')).toHaveText('Added to your cart.');
  await page.getByRole('link', { name: 'View cart' }).click();
  await expect(page.locator('.cart-line strong')).toHaveText('£73.98');
  await page.getByRole('button', { name: 'Decrease quantity' }).click();
  await expect(page.locator('.cart-line strong')).toHaveText('£36.99');
  const quantity = page.getByRole('spinbutton', { name: 'Quantity' });
  await quantity.fill('3');
  await quantity.press('Tab');
  await expect(page.locator('.cart-line strong')).toHaveText('£110.97');
  await page.reload();
  await expect(quantity).toHaveValue('3');
  await page.getByRole('link', { name: 'Checkout', exact: true }).click();
  await expect(page.locator('.total strong')).toHaveText('£114.96');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Place demo order' }).click();
  await expect(
    page.getByRole('heading', { name: 'Demo order placed.' }),
  ).toBeVisible();
  await expect(page.locator('[data-count]')).toHaveText('0');
  await page.getByRole('link', { name: 'View demo orders' }).click();
  await page.getByRole('button', { name: 'Enter demo account' }).click();
  await page.locator('.account-order summary').click();
  await expect(
    page.getByText('Natural Ube Powder · 3 × 100 g pouches · ×3'),
  ).toBeVisible();
  await page.getByRole('link', { name: 'View demo confirmation' }).click();
  await expect(
    page.getByRole('heading', { name: 'Demo order placed.' }),
  ).toBeVisible();
  await page.goto('/my-account');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(
    page.getByRole('button', { name: 'Enter demo account' }),
  ).toBeVisible();
});

test('gift amounts, buy now, removal, and gift-only delivery', async ({
  page,
}) => {
  await page.goto('/gift-card');
  await page.getByText('£50', { exact: true }).click();
  await expect(page.locator('[data-price]')).toHaveText('£50.00');
  await page.getByText('Other', { exact: true }).click();
  await page.getByLabel('Custom amount').fill('37.50');
  await expect(page.locator('[data-price]')).toHaveText('£37.50');
  await page.getByRole('button', { name: 'Buy now' }).click();
  await expect(page.locator('.total strong')).toHaveText('£37.50');
  await expect(
    page.getByText('Digital delivery', { exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Edit cart' }).click();
  await page.getByRole('button', { name: /Remove/ }).click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});

test('trade registration, approval, trials, and volume discounts', async ({
  page,
}) => {
  await page.goto('/wholesale');
  await page.getByLabel('Business type').selectOption('Bakery');
  await page.getByRole('button', { name: 'Submit demo application' }).click();
  await expect(
    page.getByRole('heading', { name: 'Application pending' }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Simulate approval' }).click();
  const kg = page.getByRole('spinbutton', { name: 'Quantity (kg)' });
  await expect(page.locator('[data-trade-price]')).toHaveText('£50.00');
  await kg.fill('15');
  await expect(page.locator('[data-trade-price]')).toHaveText('£825.00');
  await expect(page.getByRole('checkbox')).toBeDisabled();
  await kg.fill('1');
  await page.getByRole('button', { name: 'Place demo trade order' }).click();
  await expect(page.locator('.trade-orders')).toContainText('1 kg · £50.00');
  await expect(page.locator('[data-trade-price]')).toHaveText('£60.00');
  await kg.fill('15');
  await page.getByRole('button', { name: 'Place demo trade order' }).click();
  await expect(page.locator('.trade-orders')).toContainText('15 kg · £825.00');
});

test('navigation, recipe filters, FAQ, policy links, and contact', async ({
  page,
}, info) => {
  await page.goto('/');
  if (info.project.name === 'mobile') {
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await toggle.click();
    await expect(
      page.getByRole('button', { name: 'Close menu' }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await toggle.click();
  }
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Recipes' })
    .click();
  await page.getByRole('button', { name: 'Breakfast' }).click();
  await expect(page.locator('.recipe-card:visible')).toHaveCount(2);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.recipe-card:visible')).toHaveCount(
    recipes.length,
  );
  await page.getByRole('link', { name: /Fluffy Ube Pancakes/i }).click();
  await expect(
    page.getByRole('heading', { name: 'Instructions' }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole('heading', { name: 'Blog and Recipes', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('link', { name: 'Frequently Asked Questions', exact: true })
    .click();
  await page.getByText('What is Ube Powder?', { exact: true }).click();
  await expect(
    page.getByText(/carefully cooked, dried and finely milled/),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Contact Ubeba' }).click();
  await page.getByRole('button', { name: 'Send demo enquiry' }).click();
  await expect(page.locator('[data-form-status]')).toContainText(
    'Demo enquiry completed.',
  );
  for (const policy of policies) {
    await page.getByRole('link', { name: policy.label, exact: true }).click();
    await expect(page.locator('.source-link a')).toHaveAttribute(
      'href',
      '/contact',
    );
    await page.reload();
    await expect(page.locator('main h1')).toBeVisible();
  }
  for (const route of [
    '/our-ube',
    '/our-ube/natural-ube-powder?weight=200g',
    '/recipes/ube-latte',
    '/our-story',
    '/faq',
    '/blog',
    '/index.html',
  ]) {
    const response = await page.goto(route);
    expect(response.status()).toBe(200);
    await page.reload();
    await expect(page.locator('main h1')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Page not found.' }),
    ).toHaveCount(0);
  }
});

test('hero refresh keeps the frame reserved and never shows the photo on WebGL', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'mobile', 'Mobile uses the photo fallback');
  await page.goto('/');
  const hero = page.locator('[data-scene="hero-latte"]');
  await expect(hero).toHaveClass(/is-live/, { timeout: 24000 });

  const photographRequests = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/home.webp')) photographRequests.push(request.url());
  });
  let releaseScene;
  const heldScene = new Promise((resolve) => { releaseScene = resolve; });
  await page.route(/\/assets\/scenes-[^/]+\.js$/, async (route) => {
    await heldScene;
    await route.continue();
  });
  let pendingFrame;
  try {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    await expect(hero).toBeVisible();
    await expect(hero.locator('.hero-poster')).toBeHidden();
    await expect(hero.locator('canvas')).toHaveCount(0);
    pendingFrame = await hero.boundingBox();
  } finally {
    releaseScene();
  }

  await expect(hero).toHaveClass(/is-live/, { timeout: 24000 });
  await expect(hero.locator('canvas')).toBeVisible();
  await expect(hero.locator('.hero-poster')).toBeHidden();
  expect(await hero.boundingBox()).toEqual(pendingFrame);
  expect(photographRequests).toEqual([]);
});

test('hero shows its photo when WebGL cannot initialize', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'The fallback is viewport-independent');
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : getContext.call(this, kind, ...args);
    };
  });
  await page.goto('/');
  const hero = page.locator('[data-scene="hero-latte"]');
  await expect(hero).toHaveClass(/is-fallback/);
  await expect(hero.locator('.hero-poster')).toBeVisible();
  await expect(hero.locator('canvas')).toHaveCount(0);
});

test('hero and pouch 3D, lazy video chapters, and reduced motion', async ({
  page,
}, info) => {
  const mobile = info.project.name === 'mobile';
  const errors = [];
  const mediaRequests = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => {
    if (request.url().endsWith('/ube-latte-preparation.mp4')) mediaRequests.push(request);
  });

  await page.goto('/');
  const hero = page.locator('[data-scene="hero-latte"]');
  await expect(hero.locator('.hero-poster')).toHaveAttribute('fetchpriority', 'high');
  if (mobile) {
    await expect(hero.locator('canvas')).toHaveCount(0);
    await expect(hero.locator('.hero-poster')).toBeVisible();
  } else {
    await expect(hero).toHaveClass(/is-live/, { timeout: 24000 });
    await expect(hero.locator('canvas')).toBeVisible();
  }

  const video = page.locator('[data-latte-video]');
  const featurePouch = page.locator('.feature [data-scene="pouch"]');
  await expect(featurePouch.locator('canvas')).toHaveCount(0);
  await expect(featurePouch.locator('img')).toHaveAttribute('loading', 'lazy');
  if ((await video.boundingBox()).y >= page.viewportSize().height) {
    expect(mediaRequests).toHaveLength(0);
    expect(await video.getAttribute('src')).toBeNull();
  }
  await expect(video).toHaveJSProperty('autoplay', true);
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('loop', true);
  await expect(video).toHaveJSProperty('playsInline', true);
  await expect(video).toHaveJSProperty('controls', false);
  await page.getByRole('link', { name: 'Make an ube latte' }).click();
  await expect(video).toHaveAttribute('src', /ube-latte-preparation\.mp4$/);
  await expect.poll(() => video.evaluate((item) => item.currentTime)).toBeGreaterThan(0);
  expect(mediaRequests.length).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Pause Ube latte video' }).click();
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate((item) => { item.currentTime = item.duration - 0.2; });
  await page.getByRole('button', { name: 'Play Ube latte video' }).click();
  await expect.poll(() => video.evaluate((item) => item.currentTime)).toBeLessThan(2.5);

  await page.getByRole('button', { name: 'Swirl', exact: true }).click();
  await expect(video).toHaveAttribute('data-step', '3');
  await expect.poll(() => video.evaluate((item) => item.currentTime)).toBeGreaterThanOrEqual(9);
  await expect.poll(() => video.evaluate((item) => item.readyState)).toBeGreaterThanOrEqual(2);

  await page.getByRole('button', { name: 'Milk', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Milk', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => video.evaluate((item) => item.currentTime)).toBeLessThan(6);
  await page.evaluate(() => window.scrollTo(0, 0));
  if (await video.evaluate((item) => item.getBoundingClientRect().top >= innerHeight)) {
    await expect.poll(() => video.evaluate((item) => item.paused)).toBe(true);
  }

  if (!mobile) {
    await page.locator('.feature-band').evaluate((section) => {
      section.scrollIntoView({ behavior: 'instant' });
    });
    await expect(featurePouch).toHaveClass(/is-live/, { timeout: 18000 });
    await page.goto('/our-ube/natural-ube-powder');
    const product = page.locator('[data-scene="pouch"]');
    await expect(product).toHaveClass(/is-live/, { timeout: 18000 });
    const rotator = product.getByRole('group', { name: /Rotatable ube pouch/ });
    await rotator.focus();
    await expect(rotator).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(product.locator('canvas')).toHaveCount(0);
    await expect(product.locator('.scene-poster')).toBeVisible();
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ritual');
  await expect(video).toHaveJSProperty('autoplay', false);
  for (const [chapter, time] of [['Ice', 0], ['Milk', 3], ['Ube', 6], ['Swirl', 9]]) {
    const button = page.getByRole('button', { name: chapter, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => video.evaluate((item) => item.currentTime)).toBe(time);
    await expect(video).toHaveJSProperty('paused', true);
  }
  expect(errors).toEqual([]);
});

test('primary navigation and More menu', async ({ page }, info) => {
  await page.goto('/');
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click();
  }
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link')).toHaveText(['Home', 'Our Ube', 'Recipes', 'Gift Card', 'Wholesale']);
  await nav.getByText('More', { exact: true }).click();
  await expect(nav.getByRole('link', { name: 'Our Story' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav.getByRole('link', { name: 'Our Story' })).toHaveCount(0);
  await nav.getByText('More', { exact: true }).click();
  await nav.getByRole('link', { name: 'Our Story' }).click();
  await expect(page).toHaveURL(/\/our-story$/);
});
