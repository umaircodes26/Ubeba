import { productPath, shop } from './catalog.js';

export const recipes = [
  {
    id: 'latte',
    slug: 'ube-latte',
    title: 'Ube latte',
    type: 'Drinks',
    image: 'recipe-latte.webp',
    detail: 'Hot or iced, with your choice of milk.',
    original: 'delicious-ube-latte-recipes-for-dairy-and-non-dairy-lovers',
  },
  {
    id: 'pancakes',
    slug: 'ube-pancakes',
    title: 'Fluffy ube pancakes',
    type: 'Breakfast',
    image: 'recipe-pancakes.webp',
    detail: 'A purple stack for slow mornings.',
    original: 'deliciously-fluffy-ube-pancakes-a-colorful-twist-on-breakfast',
  },
  {
    id: 'brownies',
    slug: 'ube-brownies',
    title: 'Ube brownies',
    type: 'Baking',
    image: 'recipe-brownies.webp',
    detail: 'Purple yam meets the classic brownie.',
    original:
      'delicious-ube-brownies-recipe-using-ube-powder-for-a-unique-twist',
  },
  {
    id: 'cupcakes',
    slug: 'ube-cupcakes',
    title: 'Ube cupcakes',
    type: 'Baking',
    image: 'recipe-cupcakes.webp',
    detail: 'With a swirl of ube buttercream.',
    original: 'delicious-ube-cupcakes-with-ube-frosting',
  },
  {
    id: 'cookies',
    slug: 'ube-marbled-cookies',
    title: 'Ube marbled cookies',
    type: 'Baking',
    detail: 'Vanilla and ube dough swirled together.',
    original: 'delicious-ube-marbled-cookies',
  },
  {
    id: 'bowls',
    slug: 'ube-bowls',
    title: 'Ube bowls',
    type: 'Breakfast',
    image: 'recipe-bowls.webp',
    detail: 'Smoothie, açaí and yoghurt variations.',
    original: 'delicious-ube-bowls-smoothie-açaí-and-yogurt-combos-to-try',
  },
  {
    id: 'guide',
    slug: 'premium-ube-powder',
    title: 'Cooking with ube',
    type: 'Journal',
    image: 'ube-guide.webp',
    detail: 'Discover the versatility of Filipino purple yam.',
    original: 'shop-now-premium-ube-powder-blends-by-ubeba',
  },
].map((item) => ({ ...item, path: '/recipes/' + item.slug }));

export const policies = [
  {
    id: 'privacy',
    path: '/privacy-policy',
    label: 'Privacy Policy',
    source: 'blank',
  },
  {
    id: 'cookies-policy',
    path: '/cookie-policy',
    label: 'Cookie Policy',
    source: 'cookie-policy',
  },
  {
    id: 'terms',
    path: '/terms-and-conditions',
    label: 'Terms & Conditions',
    source: 't-c-s',
  },
  {
    id: 'shipping',
    path: '/shipping-policy',
    label: 'Shipping Policy',
    source: 'blank-4',
  },
  {
    id: 'accessibility',
    path: '/accessibility-statement',
    label: 'Accessibility Statement',
    source: 'blank-1',
  },
];

export const mainLinks = [
  ['/', 'Home'],
  [shop, 'Our Ube'],
  ['/recipes', 'Recipes'],
  ['/our-story', 'Our Story'],
  ['/gift-card', 'Gift Card'],
  ['/wholesale', 'Wholesale'],
];

export const routes = {
  '/': 'Home',
  [shop]: 'Our Ube',
  [productPath]: 'Natural Ube Powder',
  '/our-story': 'Our Story',
  '/recipes': 'Blog and Recipes',
  '/wholesale': 'Wholesale',
  '/gift-card': 'Gift Card',
  '/contact': 'Contact',
  '/faq': 'FAQs',
  '/cart': 'Shopping Cart',
  '/checkout': 'Checkout',
  '/my-account': 'My Account',
  ...Object.fromEntries(recipes.map((item) => [item.path, item.title])),
  ...Object.fromEntries(policies.map((item) => [item.path, item.label])),
};

export const routeAliases = {
  '/home': '/',
  '/shop': shop,
  '/product-page/natural-ube-powder': productPath,
  '/about': '/our-story',
  '/why-ubeba': '/our-story',
  '/blog': '/recipes',
  '/faqs': '/faq',
  '/contact-8': '/wholesale',
  '/blank': '/privacy-policy',
  '/blank-1': '/accessibility-statement',
  '/blank-4': '/shipping-policy',
  '/t-c-s': '/terms-and-conditions',
  ...Object.fromEntries(
    recipes.map((item) => ['/post/' + item.original, item.path]),
  ),
};

export function resolveRoutePath(rawPath, hash = '') {
  if (hash.startsWith('#/')) {
    rawPath = hash.slice(1).split('?')[0];
  }
  let cleaned = (rawPath || '/').replace(/\/index\.html$/i, '') || '/';
  cleaned = cleaned.replace(/\/+$/, '') || '/';
  if (cleaned !== '/' && cleaned.endsWith('.html')) {
    cleaned = cleaned.slice(0, -5) || '/';
  }
  let decoded = cleaned;
  try {
    decoded = decodeURIComponent(cleaned);
  } catch {
    decoded = cleaned;
  }
  return routeAliases[decoded] || routeAliases[cleaned] || decoded;
}
