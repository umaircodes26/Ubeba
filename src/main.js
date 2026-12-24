import '@fontsource-variable/fredoka/wght.css';
import '@fontsource-variable/league-spartan/wght.css';
import '@fontsource-variable/outfit/wght.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';

import './styles.css';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  CircleCheck,
  Gift,
  Info,
  Leaf,
  Mail,
  MapPin,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  Sparkle,
  Sparkles,
  UserRound,
  WheatOff,
  X,
  createIcons,
} from 'lucide';
import {
  maxQuantity,
  money,
  productPath,
  shop,
  tradePrice,
  variants,
} from './catalog.js';
import {
  cartCount,
  cartLines,
  setQuantity,
  state,
  subtotal,
  updateState,
} from './store.js';
import { policies, recipes, resolveRoutePath, routes } from './routes.js';
import { mountHero } from './hero.js';
import { mountLatteVideo } from './latte-video.js';
import {
  asset,
  contactPage,
  cta,
  faqPage,
  footer,
  giftPage,
  header,
  homePage,
  intro,
  policyPage,
  productPage,
  recipePage,
  recipesPage,
  storyPage,
} from './views.js';
import {
  accountPage,
  cartPage,
  checkoutPage,
  demoShipping,
  wholesalePage,
} from './commerce.js';

const icons = {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  CircleCheck,
  Gift,
  Info,
  Leaf,
  Mail,
  MapPin,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  Sparkle,
  Sparkles,
  UserRound,
  WheatOff,
  X,
};
const updateIcons = () =>
  createIcons({
    icons,
    attrs: { width: 18, height: 18, 'stroke-width': 1.65 },
  });
const app = document.querySelector('#app');
app.innerHTML = `${header()}<main id="main-content" tabindex="-1"></main>${footer()}
  <div class="toast" hidden><span role="status" id="toast-status"></span><a href="/cart">View cart</a><button type="button" class="circle" data-action="dismiss" aria-label="Dismiss notification"><i data-lucide="x" aria-hidden="true"></i></button></div>
  <div class="page-progress" aria-hidden="true"></div>`;
const main = document.querySelector('main');
const toast = document.querySelector('.toast');
const menu = document.querySelector('.menu-toggle');
const more = document.querySelector('.nav-more');
const progressBar = document.querySelector('.page-progress');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const mobileMenu = matchMedia('(max-width: 760px)');
let cleanup = () => {};
let activeRender = 0;
let toastTimeout;

const useHashRouting = location.protocol === 'file:';
const basePath = import.meta.env.BASE_URL.slice(0, -1);
const publicPath = (path) => basePath + path;
const localPath = (path) =>
  basePath && (path === basePath || path.startsWith(basePath + '/'))
    ? path.slice(basePath.length) || '/'
    : path;

function applyBase(container) {
  if (!basePath) return;
  for (const link of container.querySelectorAll('a[href^="/"]:not([href^="//"])')) {
    link.setAttribute('href', publicPath(link.getAttribute('href')));
  }
}
applyBase(app);

function getPath() {
  return resolveRoutePath(localPath(location.pathname), location.hash);
}
function getQueryParams() {
  if (location.hash.startsWith('#/') && location.hash.includes('?')) {
    return new URLSearchParams(location.hash.slice(location.hash.indexOf('?')));
  }
  return new URLSearchParams(location.search);
}
const pathViews = {
  '/': homePage,
  [shop]: (params) => productPage(true, params),
  [productPath]: (params) => productPage(false, params),
  '/our-story': storyPage,
  '/recipes': recipesPage,
  '/wholesale': wholesalePage,
  '/gift-card': giftPage,
  '/contact': contactPage,
  '/faq': faqPage,
  '/cart': cartPage,
  '/checkout': (params) => checkoutPage(params.get('order')),
  '/my-account': accountPage,
  ...Object.fromEntries(
    recipes.map((item) => [item.path, () => recipePage(item)]),
  ),
  ...Object.fromEntries(
    policies.map((item) => [item.path, () => policyPage(item)]),
  ),
};

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.querySelector('.navigation').classList.toggle('menu-open', open);
  if (!open) more.open = false;
}
function updateHeader() {
  document.querySelector('[data-count]').textContent = cartCount();
  document.querySelectorAll('#main-nav a').forEach((link) => {
    const path = getPath();
    const href = localPath(link.getAttribute('href'));
    if (path === href || path.startsWith(href + '/'))
      link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}
function render({ focus = false, scroll = false, focusSelector } = {}) {
  cleanup();
  cleanup = () => {};
  const token = ++activeRender;
  const path = getPath();
  const view = Object.hasOwn(pathViews, path) ? pathViews[path] : null;
  main.innerHTML = view
    ? view(getQueryParams())
    : `<section class="page wrap">${intro('404', 'Page not found.')}${cta('/', 'Go to the homepage')}</section>`;
  applyBase(main);
  if (token > 1 && !motionPreference.matches) {
    main.animate([{ opacity: 0.86 }, { opacity: 1 }], {
      duration: 240,
      easing: 'ease-out',
    });
  }
  document.title =
    path === '/'
      ? 'Ubeba · Ube Powder for Lattes, Baking & Daily Glow'
      : (routes[path] || 'Page not found') + ' · Ubeba';
  updateHeader();
  updateIcons();
  setMenu(false);
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  if (focusSelector)
    main.querySelector(focusSelector)?.focus({ preventScroll: true });
  else if (focus)
    (main.querySelector('h1') || main).focus({ preventScroll: true });
  const disposeVideo = mountLatteVideo(main, motionPreference);
  const disposeHero = mountHero(main);
  let disposeMotion = () => {};
  cleanup = () => {
    disposeHero();
    disposeVideo();
    disposeMotion();
  };
  if (main.querySelector('[data-scene],[data-reveal]')) {
    import('./motion.js')
      .then(({ enhanceMotion }) => {
        if (token === activeRender) disposeMotion = enhanceMotion(main);
      })
      .catch(() => {});
  }
}

function navigate(href) {
  if (useHashRouting && href.startsWith('/')) {
    const targetHash = '#' + href;
    if (location.hash === targetHash) {
      setMenu(false);
      return;
    }
    location.hash = targetHash;
    toast.hidden = true;
    render({ focus: true, scroll: true });
    return;
  }
  const next = new URL(href.startsWith('/') ? publicPath(href) : href, location.href);
  if (useHashRouting) {
    const targetHash = '#' + next.pathname + next.search;
    if (location.hash === targetHash) {
      setMenu(false);
      return;
    }
    location.hash = targetHash;
    toast.hidden = true;
    render({ focus: true, scroll: true });
    return;
  }
  if (
    next.pathname === location.pathname &&
    next.search === location.search &&
    next.hash
  ) {
    history.pushState({}, '', next);
    scrollToHash();
    setMenu(false);
    return;
  }
  history.pushState({}, '', next);
  toast.hidden = true;
  render({ focus: true, scroll: true });
  if (next.hash) scrollToHash();
}

function scrollToHash() {
  if (location.hash) {
    let target;
    try {
      target = document.getElementById(
        decodeURIComponent(location.hash.slice(1)),
      );
    } catch {
      return;
    }
    target?.scrollIntoView({
      behavior: motionPreference.matches ? 'instant' : 'smooth',
    });
    if (target === main) main.focus({ preventScroll: true });
  }
}

function notify(message, bag = false) {
  clearTimeout(toastTimeout);
  toast.hidden = false;
  toast.querySelector('a').hidden = !bag;
  document.querySelector('#toast-status').textContent = message;
  toastTimeout = setTimeout(() => {
    if (!toast.contains(document.activeElement)) toast.hidden = true;
  }, 6000);
}

function changeQuantity(button) {
  const input = button.closest('.quantity').querySelector('input');
  const next = Math.max(
    1,
    Math.min(
      maxQuantity,
      (Number(input.value) || 1) + Number(button.dataset.delta),
    ),
  );
  input.value = next;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}
const actions = {
  menu: () => setMenu(menu.getAttribute('aria-expanded') === 'false'),
  quantity: changeQuantity,
  remove: (button) => {
    const neighbour =
      button.closest('.cart-line').nextElementSibling ||
      button.closest('.cart-line').previousElementSibling;
    const nextId = neighbour?.querySelector('[data-action="remove"]').dataset
      .id;
    setQuantity(button.dataset.id, 0);
    render(
      nextId
        ? {
            focusSelector: `[data-action="remove"][data-id="${CSS.escape(nextId)}"]`,
          }
        : { focus: true },
    );
    notify('Item removed from your cart.');
  },
  dismiss: () => {
    toast.hidden = true;
    document.querySelector('.bag-link').focus({ preventScroll: true });
  },
  filter: (button) => {
    main
      .querySelectorAll('[data-action="filter"]')
      .forEach((item) =>
        item.setAttribute('aria-pressed', String(item === button)),
      );
    main.querySelectorAll('.recipe-card').forEach((card) => {
      card.hidden =
        button.dataset.category !== 'All' &&
        card.dataset.category !== button.dataset.category;
    });
  },
  stage: (button) => {
    main.dispatchEvent(new CustomEvent('ubeba:recipe-step', {
      detail: Number(button.dataset.step),
    }));
  },
  signin: () => {
    updateState((current) => ({ ...current, account: true }));
    render({ focus: true });
    notify('Demo account opened.');
  },
  signout: () => {
    updateState((current) => ({ ...current, account: false }));
    render({ focus: true });
    notify('Signed out of the demo account.');
  },
  approve: () => {
    if (state().trade !== 'pending') return;
    updateState((current) => ({ ...current, trade: 'approved' }));
    render({ focusSelector: '[name="kg"]' });
    notify('Demo trade account approved.');
  },
};

document.addEventListener('click', (event) => {
  if (more.open && !more.contains(event.target)) more.open = false;
  const button = event.target.closest('button[data-action]');
  if (button) {
    actions[button.dataset.action]?.(button);
    return;
  }
  const anchor = event.target.closest('a[href]');
  if (
    !anchor ||
    anchor.target ||
    anchor.hasAttribute('download') ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const rawHref = anchor.getAttribute('href') || '';
  if (useHashRouting && rawHref.startsWith('/')) {
    event.preventDefault();
    navigate(rawHref);
    return;
  }
  const next = new URL(anchor.href);
  if (next.origin !== location.origin) return;
  event.preventDefault();
  navigate(anchor.href);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (more.open) {
    more.open = false;
    more.querySelector('summary').focus();
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
mobileMenu.addEventListener('change', () => setMenu(false));

function updateConfigurator(form) {
  if (form.dataset.form === 'product') {
    const weight = form.elements.weight.value;
    const item = variants[weight];
    const quantity = Number(form.elements.quantity.value) || 1;
    form.querySelector('[data-variant]').textContent =
      item.format + (item.demo ? ' · Demo price' : '');
    form.querySelector('[data-price]').textContent = money(
      item.price * quantity,
    );
    const bundle = main.querySelector('[data-product-bundle]');
    const model = main.querySelector('[data-product-model]');
    bundle.hidden = !item.image;
    model.hidden = Boolean(item.image);
    if (item.image) {
      const image =
        bundle.querySelector('img') || document.createElement('img');
      const url = asset(item.image);
      if (image.getAttribute('src') !== url) {
        image.decoding = 'async';
        image.loading = 'lazy';
        image.alt = item.format + ' of Ubeba Natural Ube Powder';
        image.src = url;
        bundle.replaceChildren(image);
      }
    }
    const details = main.querySelector('[data-details-link]');
    if (details)
      details.href = publicPath(productPath) + '?weight=' + encodeURIComponent(weight);
  }
  if (form.dataset.form === 'gift') {
    const other = form.elements.amount.value === 'other';
    form.querySelector('[data-custom-amount]').hidden = !other;
    form.elements.custom.disabled = !other;
    form.elements.custom.required = other;
    const price = Number(
      other ? form.elements.custom.value : form.elements.amount.value,
    );
    form.querySelector('[data-price]').textContent = price
      ? money(
          Math.round(price * 100) * (Number(form.elements.quantity.value) || 1),
        )
      : 'Choose an amount';
  }
  if (form.dataset.form === 'trade-order') {
    const kg = Number(form.elements.kg.value) || 0;
    if (form.elements.trial) form.elements.trial.disabled = kg !== 1;
    const rate = tradePrice(kg, !!form.elements.trial?.checked);
    form.querySelector('[data-trade-price]').textContent = money(rate * kg);
    form.querySelector('[data-trade-rate]').textContent =
      money(rate) + ' per kg';
  }
}

document.addEventListener('input', (event) => {
  const form = event.target.closest('form[data-form]');
  if (form && form.dataset.form !== 'cart-line') updateConfigurator(form);
});
document.addEventListener('change', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  if (
    form.dataset.form === 'cart-line' &&
    event.target.name === 'quantity' &&
    event.target.checkValidity()
  ) {
    setQuantity(form.dataset.id, Number(event.target.value));
    form.querySelector('strong').textContent = money(
      cartLines().find((line) => line.id === form.dataset.id).price *
        Number(event.target.value),
    );
    main.querySelector('.summary-row strong').textContent = money(subtotal());
    updateHeader();
  } else updateConfigurator(form);
});

const sampleId = (prefix) =>
  prefix +
  '-' +
  globalThis.crypto
    .getRandomValues(new Uint32Array(1))[0]
    .toString(16)
    .padStart(8, '0')
    .toUpperCase();
document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  switch (form.dataset.form) {
    case 'product':
    case 'gift': {
      const gift = form.dataset.form === 'gift';
      const amount = gift
        ? form.elements.amount.value === 'other'
          ? form.elements.custom.value
          : form.elements.amount.value
        : 0;
      const id = gift
        ? 'gift-' + Math.round(Number(amount) * 100)
        : form.elements.weight.value;
      const previouslyInBag = state().cart[id] || 0;
      setQuantity(id, Number(form.elements.quantity.value), true);
      updateHeader();
      if (event.submitter?.name === 'checkout' && cartCount())
        navigate('/checkout');
      else
        notify(
          (state().cart[id] || 0) === previouslyInBag
            ? 'This item has reached the cart quantity limit.'
            : 'Added to your cart.',
          true,
        );
      break;
    }
    case 'checkout': {
      const items = cartLines();
      if (!items.length) return;
      const order = {
        id: sampleId('DEMO'),
        items,
        total: subtotal() + demoShipping(items),
      };
      updateState((current) => ({
        ...current,
        cart: {},
        orders: [...current.orders, order],
      }));
      navigate('/checkout?order=' + encodeURIComponent(order.id));
      break;
    }
    case 'register-trade':
      if (state().trade !== 'none') return;
      updateState((current) => ({ ...current, trade: 'pending' }));
      render({ focusSelector: '[data-action="approve"]' });
      notify('Demo application submitted.');
      break;
    case 'trade-order': {
      if (state().trade !== 'approved') return;
      const kg = Number(form.elements.kg.value);
      const trial =
        state().tradeOrders.length === 0 && !!form.elements.trial?.checked;
      const order = {
        id: sampleId('TRADE'),
        kg,
        total: tradePrice(kg, trial) * kg,
      };
      updateState((current) => ({
        ...current,
        tradeOrders: [...current.tradeOrders, order],
      }));
      render({ focusSelector: '[name="kg"]' });
      notify('Demo trade order ' + order.id + ' placed.');
      break;
    }
    case 'contact':
      form.querySelector('[data-form-status]').textContent =
        'Demo enquiry completed. To send a real enquiry, use the email link.';
      break;
  }
});

window.addEventListener('popstate', () => {
  render();
  if (location.hash && !location.hash.startsWith('#/')) scrollToHash();
});
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#/')) render({ focus: true, scroll: true });
});
window.addEventListener('ubeba:storage', () => {
  if (['/cart', '/checkout', '/my-account', '/wholesale'].includes(getPath()))
    render();
  else updateHeader();
});
motionPreference.addEventListener('change', () => render());
let progressFrame;
window.addEventListener(
  'scroll',
  () => {
    if (progressFrame) return;
    progressFrame = requestAnimationFrame(() => {
      progressFrame = 0;
      const maximum = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.transform = 'scaleX(' + (maximum > 0 ? window.scrollY / maximum : 0) + ')';
    });
  },
  { passive: true },
);
render();
if (location.hash) scrollToHash();
