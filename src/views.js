import {
  brand,
  giftAmounts,
  maxQuantity,
  money,
  productName,
  productPath,
  shop,
  variants,
} from './catalog.js';
import published from './published-content.json';
import { mainLinks, policies, recipes } from './routes.js';
import { brandCopy } from './brand-copy.js';

export const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ],
  );
export const asset = (file) => import.meta.env.BASE_URL + 'assets/' + file;
export const icon = (name) =>
  `<i data-lucide="${name}" aria-hidden="true"></i>`;
export const photo = (name, alt, extra = '') =>
  `<img src="${asset(name)}" alt="${alt}" loading="lazy" decoding="async" ${extra}>`;
export const cta = (
  href,
  label,
  style = 'primary',
  symbol = 'arrow-up-right',
) => `<a class="btn ${style}" href="${href}">${label} ${icon(symbol)}</a>`;
export const note = (text) =>
  `<p class="notice">${icon('info')}<span>${text}</span></p>`;
export const eyebrow = (text) => `<p class="eyebrow"><span></span>${text}</p>`;

const navLinks = (links) =>
  links.map(([path, label]) => `<a href="${path}">${label}</a>`).join('');

export function header() {
  const primaryLinks = mainLinks.filter(([path]) => path !== '/our-story');
  return `<header class="site-header">
    <div class="navigation">
      <a class="brand" href="/" aria-label="Ubeba home">
        <img src="${asset('logo.png')}" alt="" width="56" height="56" decoding="async">
      </a>
      <nav id="main-nav" aria-label="Main navigation">
        ${navLinks(primaryLinks)}
        <details class="nav-more">
          <summary>More</summary>
          <div class="nav-more-links">${navLinks([
            ['/our-story', 'Our Story'],
            ['/faq', 'FAQs'],
            ['/contact', 'Contact'],
          ])}</div>
        </details>
      </nav>
      <div class="header-actions">
        <a class="account-link circle" href="/my-account" aria-label="My account">${icon('user-round')}</a>
        <a class="bag-link" href="/cart">${icon('shopping-bag')} <span>Cart</span> <span data-count>0</span></a>
        <button class="circle menu-toggle" type="button" data-action="menu" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">${icon('menu')}</button>
      </div>
    </div>
  </header>`;
}

export function footer() {
  return `<footer class="footer">
    <div class="footer-main wrap">
      <div class="footer-lead">
        <div class="footer-brand-row">
          <img src="${asset('logo.png')}" alt="Ubeba" width="58" height="58" loading="lazy">
          <span class="footer-wordmark">UBEBA</span>
        </div>
        <a class="footer-mail" href="mailto:${brand.email}">${brand.email}</a>
      </div>
      <div><h2>Explore</h2>${navLinks(mainLinks)}</div>
      <div><h2>Help</h2>${navLinks([
        ['/contact', 'Contact'],
        ['/faq', 'Frequently Asked Questions'],
        ['/my-account', 'My Account'],
        ['/shipping-policy', 'Shipping Policy'],
      ])}</div>
      <div><h2>Ubeba Limited</h2><address>3F1 Third Floor<br>3 Hill Street, New Town<br>Edinburgh EH2 3JP</address>
      <div class="socials"><a href="${brand.instagram}" target="_blank" rel="noopener noreferrer">Instagram ${icon('arrow-up-right')}</a><a href="${brand.tiktok}" target="_blank" rel="noopener noreferrer">TikTok ${icon('arrow-up-right')}</a></div></div>
    </div>
    <div class="footer-bottom wrap"><p>© Ubeba Limited · Company No. 856028 · VAT No. 505510628</p>
      <nav aria-label="Policies">${navLinks(policies.filter((item) => item.id !== 'shipping').map((item) => [item.path, item.label]))}</nav>
    </div>
  </footer>`;
}

const badges = `<section class="qualities-band" aria-label="Product qualities">
  <div class="qualities wrap">
    <article class="quality-card" data-card-reveal>
      <span class="quality-icon">${icon('leaf')}</span>
      <strong>100% natural ube</strong>
    </article>
    <article class="quality-card" data-card-reveal>
      <span class="quality-icon">${icon('sparkle')}</span>
      <strong>Naturally vibrant</strong>
    </article>
    <article class="quality-card" data-card-reveal>
      <span class="quality-icon">${icon('wheat-off')}</span>
      <strong>Gluten-free &amp; vegan</strong>
    </article>
    <article class="quality-card" data-card-reveal>
      <span class="quality-icon">${icon('map-pin')}</span>
      <strong>Grown in the Philippines</strong>
    </article>
  </div>
</section>`;

const ritual = [
  ['Ice', 'Fill a glass with ice.'],
  ['Milk', 'Pour cold milk over the ice.'],
  [
    'Ube',
    'Take 1–2 tsp of Ubeba’s ube powder in a small bowl and add a dash of warm water. Mix well with a whisk to make a smooth paste.',
  ],
  ['Swirl', 'Stir in the ube paste until fully combined.'],
];

const stage = (
  kind,
  image,
  alt,
) => `<div class="scene-stage" data-scene="${kind}">
  ${photo(image, alt, 'class="scene-poster"')}
  <div class="scene-mount"></div>
</div>`;

export function homePage() {
  return `<section class="hero">
    <div class="hero-composition wrap">
      <div class="hero-copy">
        <h1 tabindex="-1">UBEBA</h1>
        <h2>${escapeHTML(brandCopy.heroTitle)}</h2>
        <p>${escapeHTML(brandCopy.heroText)}</p>
        <div class="hero-actions">${cta(shop, 'Try Ubeba Now')}<a class="text-link" href="#ritual">Make an ube latte ${icon('arrow-down')}</a></div>
      </div>
      <div class="hero-visual-shell">
        <div class="hero-visual" data-scene="hero-latte">
          <img class="hero-poster" data-src="${asset('home.webp')}" alt="Ubeba ube powder beside an iced purple ube latte" fetchpriority="high" width="827" height="1000">
          <div class="scene-mount"></div>
        </div>
      </div>
    </div>
  </section>
  ${badges}
  <section id="ritual" class="ritual">
    <div class="wrap section-intro">
      <h2 data-reveal>Recipe Highlight <span>Ube Latte</span></h2>
      <p>Ever wondered how to make the perfect Ube latte?</p>
    </div>
    <div class="ritual-layout wrap">
      <div class="ritual-visual">
        <div class="ritual-video-frame">
          <video class="ritual-video" autoplay loop muted playsinline preload="none" width="720" height="600"
            aria-label="How to make an iced ube latte" data-latte-video></video>
          <button class="ritual-playback" type="button" aria-label="Play Ube latte video" data-latte-playback></button>
        </div>
        <div class="ritual-controls" aria-label="Latte preparation steps">${ritual.map(([name], index) => `<button type="button" data-action="stage" data-step="${index}" aria-pressed="${index === 0}">${name}</button>`).join('')}</div>
      </div>
      <div class="ritual-steps">${ritual
        .map(
          ([name, description], index) => `<article data-ritual-step="${index}" data-card-reveal>
        <span class="step-number" aria-hidden="true">0${index + 1}</span><div><h3>${name}</h3><p>${escapeHTML(description)}</p></div>
      </article>`,
        )
        .join('')}
      ${cta('/recipes/ube-latte', 'Iced Ube Latte', 'outline')}</div>
    </div>
  </section>
  <section class="feature-band">
    <div class="feature wrap">
      <div class="feature-media" data-card-reveal>${stage('pouch', 'pouch.webp', 'Ubeba’s 100 g Natural Ube Powder pouch')}</div>
      <div class="feature-copy" data-card-reveal>
        <h2 data-reveal>Our Products</h2>
        <p>Our finely milled ube powder brings the purple yam’s natural colour and gently sweet, nutty flavour to drinks, breakfast and baking.</p>
        <div class="weight-preview" aria-label="Available sizes">
          <a href="${productPath}?weight=100g">100g · ${money(variants['100g'].price)}</a>
          <a href="${productPath}?weight=200g">200g · ${money(variants['200g'].price)}</a>
          <a href="${productPath}?weight=300g">300g · ${money(variants['300g'].price)}</a>
          <a href="${productPath}?weight=1kg">1kg · ${money(variants['1kg'].price)}</a>
        </div>
        <div class="feature-actions">${cta(productPath, 'Order Yours Now!')}<span>From ${money(variants['100g'].price)}</span></div>
      </div>
    </div>
  </section>
  <section class="recipe-section">
    <div class="wrap">
      <div class="section-head">
        <h2 data-reveal>Blog and Recipes</h2>
        ${cta('/recipes', 'See Our Ube Recipes', 'outline')}
      </div>
      <div class="recipe-grid bento-recipes">${recipes.slice(0, 3).map(recipeCard).join('')}</div>
    </div>
  </section>
  <section class="home-story-band">
    <div class="home-story wrap">
      <div class="story-media-card" data-card-reveal>
        ${photo('story.webp', 'A hand holding an Ubeba pouch in front of a map of the Philippines')}
      </div>
      <div class="story-copy-card" data-card-reveal>
        <h2 data-reveal>Why Ubeba?</h2>
        <p>${escapeHTML(brandCopy.story[0])}</p>
        <p class="story-sub">${escapeHTML(brandCopy.story[2])}</p>
        ${cta('/our-story', 'Get to Know Us', 'outline')}
      </div>
    </div>
  </section>
  <section class="explore-bento wrap" aria-label="Explore Ubeba">
    <article class="explore-card" data-card-reveal>
      <h3>Wholesale Enquiries</h3>
      <p>${escapeHTML(brandCopy.wholesaleLead)}</p>
      ${cta('/wholesale', 'Wholesale', 'outline')}
    </article>
    <article class="explore-card explore-card-accent" data-card-reveal>
      <h3>eGift Card</h3>
      <p>You can’t go wrong with a gift card!</p>
      ${cta('/gift-card', 'Gift Card', 'light')}
    </article>
    <article class="explore-card" data-card-reveal>
      <h3>Ubeba FAQ's</h3>
      <p>Store in a cool, dry place away from direct sunlight. Always reseal the pouch after use to maintain freshness.</p>
      <div class="explore-links">${cta('/faq', 'Frequently Asked Questions', 'outline')}<a class="text-link" href="/contact">Let’s Chat ${icon('arrow-up-right')}</a></div>
    </article>
  </section>`;
}

export function intro(label, title, description = '') {
  return `<div class="page-intro">${label ? eyebrow(label) : ''}<h1 tabindex="-1">${title}</h1>${description ? `<p class="lead">${description}</p>` : ''}</div>`;
}

export function productPage(isListing, query) {
  const selection = query.get('weight');
  const selected = Object.hasOwn(variants, selection) ? selection : '100g';
  const info = variants[selected];
  const overview = isListing
    ? brandCopy.shopDescription
    : brandCopy.productDescription;
  return `<section class="page wrap">
    ${isListing ? intro('', 'Our Ube', 'Ube, made simple.') : `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="${shop}">Our Ube</a><span>/</span><span>Natural Ube Powder</span></nav>`}
    <div class="product-grid product-layout">
      <div class="product-media" data-card-reveal>
        <div data-product-model ${info.image ? 'hidden' : ''}>
          ${stage('pouch', 'pouch.webp', 'Ubeba Natural Ube Powder retail pouch')}
          <p class="scene-instructions">Drag to rotate the 100 g pouch when 3D is available.</p>
        </div>
        <div class="product-bundle" data-product-bundle ${info.image ? '' : 'hidden'}>
          ${info.image ? photo(info.image, info.format + ' of Ubeba Natural Ube Powder') : ''}
        </div>
      </div>
      <div class="product-info panel-surface" data-card-reveal>
        ${eyebrow('100% NATURAL UBE')}
        ${isListing ? `<h2><a href="${productPath}">${productName}</a></h2>` : `<h1 tabindex="-1">${productName}</h1>`}
        <p class="lead">${escapeHTML(overview)}</p>
        <form data-form="product">
          <fieldset><legend>Weight</legend><div class="choices">${Object.keys(
            variants,
          )
            .map(
              (weight) =>
                `<label class="choice"><input name="weight" type="radio" value="${weight}" ${weight === selected ? 'checked' : ''}><span>${weight}</span></label>`,
            )
            .join('')}</div></fieldset>
          <p class="variant-format" data-variant>${info.format}${info.demo ? ' · Demo price' : ''}</p>
          <p class="price" data-price aria-live="polite">${money(info.price)}</p>
          <div class="buy-row">${quantity()}<button class="btn primary" type="submit">Add to Cart ${icon('shopping-bag')}</button></div>
          <button class="text-link" type="submit" name="checkout" value="yes">Buy Now ${icon('arrow-up-right')}</button>
        </form>
        ${isListing ? `<a class="text-link details-link" href="${productPath}?weight=${encodeURIComponent(selected)}" data-details-link>Product details ${icon('arrow-up-right')}</a>` : productDetails()}
      </div>
    </div>
  </section>`;
}

export function quantity(value = 1) {
  return `<div class="quantity"><button type="button" data-action="quantity" data-delta="-1" aria-label="Decrease quantity">${icon('minus')}</button>
    <input type="number" name="quantity" value="${value}" min="1" max="${maxQuantity}" step="1" inputmode="numeric" aria-label="Quantity" required>
    <button type="button" data-action="quantity" data-delta="1" aria-label="Increase quantity">${icon('plus')}</button></div>`;
}

function productDetails() {
  return `<div class="accordions">${brandCopy.productFacts.map(([title, text]) => disclosure(title, `<p>${text}</p>`)).join('')}</div>`;
}

function recipeCard(item) {
  const title = escapeHTML(published[item.id].title);
  return `<article class="recipe-card" data-category="${item.type}" data-card-reveal>
    <a href="${item.path}" class="${item.image ? '' : 'recipe-card-text'}">
      ${item.image ? `<div class="recipe-photo">${photo(item.image, '')}</div>` : ''}
      <div class="card-caption"><div><p class="eyebrow">${item.type}</p><h3>${title}</h3><p class="card-detail">${escapeHTML(item.detail)}</p></div><span class="card-arrow">${icon('arrow-up-right')}</span></div>
    </a>
  </article>`;
}

export function recipesPage() {
  return `<section class="page wrap">${intro('', 'Blog and Recipes')}
    <div class="filter-row" aria-label="Filter recipes">${[
      'All',
      ...new Set(recipes.map((item) => item.type)),
    ]
      .map(
        (type, index) =>
          `<button class="pill" type="button" data-action="filter" data-category="${type}" aria-pressed="${index === 0}">${type}</button>`,
      )
      .join('')}</div>
    <div class="recipe-grid">${recipes.map(recipeCard).join('')}</div>
  </section>`;
}

export function blocksToHTML(blocks) {
  return blocks
    .map(([type, text]) => {
      if (
        type === 'heading' ||
        (type === 'p' &&
          /^(ingredients|instructions|hot ube latte|iced ube latte)/i.test(
            text,
          ) &&
          text.length < 60)
      ) {
        return `<h2>${escapeHTML(text)}</h2>`;
      }
      if (type === 'ul' || type === 'ol') {
        return `<${type}>${text.map((line) => `<li>${escapeHTML(line)}</li>`).join('')}</${type}>`;
      }
      return `<p>${escapeHTML(text)}</p>`;
    })
    .join('');
}

export function recipePage(item) {
  const content = published[item.id];
  return `<article class="page wrap">
    <a href="/recipes" class="text-link">${icon('arrow-left')} All recipes</a>
    <div class="article-grid">
      <div class="article-copy panel-surface" data-card-reveal>
        ${intro(item.type, escapeHTML(content.title))}
        <div class="prose">${blocksToHTML(content.blocks)}</div>
        <p class="source-link"><a href="/recipes">See Our Ube Recipes ${icon('arrow-up-right')}</a></p>
      </div>
      <aside class="article-aside" data-card-reveal>
        ${item.image ? photo(item.image, item.title) : ''}
        <div class="aside-card"><h2>Natural Ube Powder</h2>${cta(productPath, 'Try Ubeba Now')}</div>
      </aside>
    </div>
  </article>`;
}

export function storyPage() {
  return `<section class="page wrap">
    <div class="story-grid">
      <div class="panel-surface" data-card-reveal>${intro('OUR STORY', 'Why Ubeba?')}
        <div class="prose">${brandCopy.story.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}</div>
        ${cta(shop, 'Explore our ube')}
      </div>
      ${photo('story.webp', 'An Ubeba pouch held in front of a map of the Philippines', 'class="story-photo"')}
    </div>
  </section>`;
}

function disclosure(title, content) {
  return `<details><summary>${title} ${icon('plus')}</summary><div class="disclosure-content">${content}</div></details>`;
}

export function faqPage() {
  const groups = [];
  for (const block of published.faq.blocks) {
    if (block[0] === 'heading') groups.push({ title: block[1], blocks: [] });
    else groups.at(-1)?.blocks.push(block);
  }
  return `<section class="page wrap article-width">${intro('', escapeHTML(published.faq.title))}
    <div class="accordions panel-surface" data-card-reveal>${groups.map(({ title, blocks }) => disclosure(escapeHTML(title), blocksToHTML(blocks))).join('')}</div>
    ${cta('/contact', 'Contact Ubeba', 'outline')}
  </section>`;
}

export function policyPage(item) {
  return `<article class="page wrap article-width">${intro('UBEBA LIMITED', escapeHTML(published[item.id].title))}
    ${note('This is Ubeba’s published policy for its live store. This assessment demo uses browser storage to simulate shopping and account activity.')}
    <div class="prose panel-surface" data-card-reveal>${blocksToHTML(published[item.id].blocks)}</div>
    <p class="source-link"><a href="/contact">Contact Ubeba ${icon('arrow-up-right')}</a></p>
  </article>`;
}

export function contactPage() {
  return `<section class="page wrap"><div class="story-grid">
    <div class="panel-surface" data-card-reveal>${intro('', 'Let’s Chat')}
      ${cta('mailto:' + brand.email, brand.email, 'outline', 'mail')}
      <address><strong>Ubeba Limited</strong><br>3F1 Third Floor<br>3 Hill Street, New Town<br>Edinburgh EH2 3JP</address>
    </div>
    <div class="panel" data-card-reveal><h2>Contact demo</h2>
      ${note('Try the form with a preset sample. To reach Ubeba, use the email link.')}
      <form data-form="contact"><label>Enquiry type<select name="topic"><option>Product question</option><option>Order support</option><option>General enquiry</option></select></label>
        <label>Sample message<textarea readonly rows="4">Hello, I’d like to learn more about using your ube powder.</textarea></label>
        <button class="btn primary" type="submit">Send demo enquiry ${icon('arrow-up-right')}</button>
        <p class="inline-status" data-form-status role="status"></p>
      </form>
    </div>
  </div></section>`;
}

export function giftPage() {
  return `<section class="page wrap"><div class="product-grid">
    <div class="gift-photo" data-card-reveal>${photo('gift-card.webp', 'Ubeba eGift Card')}</div>
    <div class="product-info panel-surface" data-card-reveal>${intro('', 'eGift Card', 'You can’t go wrong with a gift card!')}
      ${note('Demo gift cards are recorded in this browser. No code or email is issued.')}
      <form data-form="gift">
        <fieldset><legend>Amount</legend><div class="choices">${[
          ...giftAmounts,
          'other',
        ]
          .map(
            (amount, i) =>
              `<label class="choice"><input type="radio" name="amount" value="${amount}" ${i === 0 ? 'checked' : ''}><span>${amount === 'other' ? 'Other' : '£' + amount}</span></label>`,
          )
          .join('')}</div></fieldset>
        <label data-custom-amount hidden>Custom amount (£) <input type="number" name="custom" min="1" max="500" step=".01" disabled></label>
        <p class="price" data-price aria-live="polite">£25.00</p>
        <div class="buy-row">${quantity()}<button class="btn primary" type="submit">Add to Cart ${icon('shopping-bag')}</button></div>
        <button class="text-link" type="submit" name="checkout" value="yes">Buy Now ${icon('arrow-up-right')}</button>
      </form>
    </div>
  </div></section>`;
}
