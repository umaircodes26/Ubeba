import { expect, test } from '@playwright/test';
import { policies, recipes, routes } from '../src/routes.js';

test('every public route and its local assets render without browser errors', async ({
  page,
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
    if (url.origin !== 'http://127.0.0.1:4173') continue;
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

test('scroll choreography and 3D interaction with reduced-motion fallback', async ({
  page,
}, info) => {
  const mobile = info.project.name === 'mobile';
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  const hero = page.locator('[data-scene="hero-latte"]');
  if (mobile) {
    await expect(hero.locator('canvas')).toHaveCount(0);
    await expect(hero.locator('img.hero-poster')).toBeVisible();
  } else {
    await expect(hero).toHaveClass(/is-live/, { timeout: 24000 });
    await expect(hero.locator('canvas')).toBeVisible();
  }
  await page.getByRole('link', { name: 'Make an ube latte' }).click();
  const stage = page.locator('[data-scene="latte"]');
  if (!mobile) {
    await expect(stage).toHaveClass(/is-live/, { timeout: 18000 });
    const canvas = stage.locator('canvas');
    const box = await canvas.boundingBox();
    expect(box.width).toBeGreaterThan(250);
    await page.mouse.move(
      box.x + box.width / 2,
      box.y + Math.min(180, box.height / 2),
    );
    await page.mouse.down();
    await page.mouse.move(
      box.x + box.width / 2 + 75,
      box.y + Math.min(180, box.height / 2) + 12,
      { steps: 6 },
    );
    await page.mouse.up();
  } else await expect(stage.locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Swirl', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Swirl', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(stage).toHaveAttribute('data-step', '3');
  await page.getByRole('button', { name: 'Milk', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Milk', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  if (!mobile) {
    await page.goto('/our-ube/natural-ube-powder');
    const product = page.locator('[data-scene="pouch"]');
    await expect(product).toHaveClass(/is-live/, { timeout: 18000 });
    const canvas = product.locator('canvas');
    await expect(canvas).toBeVisible();
    const rotator = product.getByRole('group', { name: /Rotatable ube pouch/ });
    await rotator.focus();
    await expect(rotator).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(canvas).toHaveCount(0);
    await expect(product.locator('.scene-poster')).toBeVisible();
  }
  expect(errors).toEqual([]);
});
