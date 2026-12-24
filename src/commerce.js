import { brandCopy } from './brand-copy.js';
import { brand, money, shop, tradePrice, variants } from './catalog.js';
import { cartLines, state, subtotal } from './store.js';
import {
  asset,
  cta,
  escapeHTML,
  icon,
  intro,
  note,
  photo,
  quantity,
} from './views.js';

export function cartPage() {
  const lines = cartLines();
  return `<section class="page wrap">
    ${intro('', 'Shopping Cart')}
    ${
      lines.length
        ? `<div class="commerce-grid"><div class="cart-lines">${lines
            .map(
              (line) => `
      <article class="cart-line">
        <div class="cart-photo">${line.gift ? icon('gift') : `<img src="${asset(variants[line.id]?.image || 'pouch.webp')}" alt="" width="90" height="92" loading="lazy" decoding="async">`}</div>
        <div class="line-copy"><h2>${line.title}</h2><p>${line.subtitle}</p>
          <button type="button" class="text-link" data-action="remove" data-id="${line.id}">Remove<span class="sr-only"> ${line.subtitle}</span></button>
        </div>
        <form data-form="cart-line" data-id="${line.id}" aria-label="Quantity for ${line.title} ${line.subtitle}">
          ${quantity(line.quantity)}<strong>${money(line.price * line.quantity)}</strong>
        </form>
      </article>`,
            )
            .join('')}</div>
      <aside class="panel summary"><h2>Order summary</h2>
        <div class="summary-row"><span>Subtotal</span><strong>${money(subtotal())}</strong></div>
        <p>Delivery is calculated at checkout.</p>${cta('/checkout', 'Checkout')}${cta(shop, 'Continue shopping', 'outline')}
      </aside></div>`
        : emptyBag()
    }
  </section>`;
}

const emptyBag =
  () => `<div class="empty-state">${icon('shopping-bag')}<h2>Your cart is empty.</h2>
  <p>Explore our ube powder to get started.</p>${cta(shop, 'Shop our ube')}</div>`;

export const demoShipping = (lines) =>
  lines.some((line) => !line.gift) ? 399 : 0;

export function checkoutPage(orderId) {
  const lines = cartLines();
  const order = state().orders.find((item) => item.id === orderId);
  return `<section class="page wrap">${intro('STORE DEMO', 'Checkout')}
    ${
      order
        ? `<div class="empty-state">${icon('circle-check')}<h2>Demo order placed.</h2>
      <p>Order ${escapeHTML(order.id)} · ${money(order.total)}. Your sample order is available in My Account.</p>
      ${cta('/my-account', 'View demo orders')}</div>`
        : lines.length
          ? `
    <div class="commerce-grid">
      <div class="panel">
        ${note('Use the sample below to test checkout. No real address, contact details or payment are required.')}
        <form data-form="checkout"><h2>Delivery and payment</h2>
          ${
            demoShipping(lines)
              ? `<label>Sample delivery address<input readonly value="Demo Recipient, Example Street, Edinburgh"></label>
          <label>Delivery method<input readonly value="UK tracked delivery · demo rate"></label>`
              : '<p>Digital delivery preview for your demo gift card.</p>'
          }
          <label>Payment method<input readonly value="Demo payment"></label>
          <label class="check"><input type="checkbox" required> I understand this is a simulated order.</label>
          <button class="btn primary" type="submit">Place demo order ${icon('arrow-up-right')}</button>
        </form>
      </div>
      <aside class="panel summary"><h2>Order summary</h2>
        ${lines.map((line) => `<div class="summary-row"><span>${line.title} · ${line.quantity}×<small>${line.subtitle}</small></span><strong>${money(line.price * line.quantity)}</strong></div>`).join('')}
        <div class="summary-row"><span>Subtotal</span><strong>${money(subtotal())}</strong></div>
        <div class="summary-row"><span>${demoShipping(lines) ? 'Delivery · demo rate' : 'Digital delivery'}</span><strong>${money(demoShipping(lines))}</strong></div>
        <div class="summary-row total"><span>Total</span><strong>${money(subtotal() + demoShipping(lines))}</strong></div>
        <a href="/cart" class="text-link">Edit cart ${icon('arrow-up-right')}</a>
      </aside>
    </div>`
          : emptyBag()
    }
  </section>`;
}

export function accountPage() {
  const { account, orders, trade, tradeOrders } = state();
  return `<section class="page wrap">${intro('STORE DEMO', 'My Account')}
    ${note('This sample account and its orders live in this browser. The demo uses a preset profile and needs no credentials.')}
    <div class="commerce-grid">
      <div class="panel">
        <h2>${account ? 'Demo account' : 'Open the demo account'}</h2>
        ${
          account
            ? `<p>Signed in as Demo Shopper.</p><button type="button" class="btn outline" data-action="signout">Sign out</button>
          <h3>Retail orders</h3>
          ${
            orders.length
              ? orders
                  .slice()
                  .reverse()
                  .map(
                    (
                      order,
                    ) => `<details class="account-order"><summary>${escapeHTML(order.id)} · ${money(order.total)}</summary>
            <ul>${order.items.map((item) => `<li>${escapeHTML(item.title)} · ${escapeHTML(item.subtitle)} · ×${item.quantity}</li>`).join('')}</ul>
            <a href="/checkout?order=${encodeURIComponent(order.id)}">View demo confirmation</a></details>`,
                  )
                  .join('')
              : '<p>Your demo retail orders will appear here.</p>'
          }`
            : '<button type="button" class="btn primary" data-action="signin">Enter demo account</button>'
        }
      </div>
      <div class="panel"><h2>Trade account</h2><p>${{ none: 'Register a sample business to preview trade pricing and ordering.', pending: 'Your demo trade application is pending approval.', approved: 'Your demo trade account is approved.' }[trade]}</p>
        ${cta('/wholesale', 'Trade dashboard', 'outline')}
        ${
          account && tradeOrders.length
            ? `<h3>Trade orders</h3><ul class="trade-orders">${tradeOrders
                .slice()
                .reverse()
                .map(
                  (order) =>
                    `<li>${escapeHTML(order.id)} · ${order.kg} kg · ${money(order.total)}</li>`,
                )
                .join('')}</ul>`
            : ''
        }
      </div>
    </div>
  </section>`;
}

export function wholesalePage() {
  const { trade, tradeOrders } = state();
  const trialAvailable = tradeOrders.length === 0;
  return `<section class="page wrap">
    ${intro('', 'Wholesale Enquiries', escapeHTML(brandCopy.wholesaleLead))}
    <div class="trade-rates">
      <article><h2>${money(tradePrice(1, true))}<small> / kg</small></h2><p>1 kg trial for a new trade partner’s first order</p></article>
      <article><h2>${money(tradePrice(1, false))}<small> / kg</small></h2><p>Standard trade price</p></article>
      <article><h2>${money(tradePrice(15, false))}<small> / kg</small></h2><p>Orders of 15 kg and above</p></article>
    </div>
    <div class="story-grid trade-layout">
      <div class="prose"><h2>From 1 kg to 25 kg+</h2>
        <p>${escapeHTML(brandCopy.wholesaleDescription)}</p>
        ${cta('mailto:' + brand.email, 'Email the trade team', 'outline', 'mail')}
        ${photo('latte.webp', 'Layered purple ube drink')}
      </div>
      <div class="panel trade-panel">
        ${note('Trade registration, approval and ordering are simulated in this browser. Use the preset sample business.')}
        ${
          trade === 'none'
            ? `<h2>Register for trade</h2><form data-form="register-trade">
          <label>Sample business<input value="Demo Purple Café" readonly></label>
          <label>Business type<select name="business"><option>Café</option><option>Bakery</option><option>Restaurant</option><option>Food manufacturer</option></select></label>
          <button class="btn primary" type="submit">Submit demo application ${icon('arrow-up-right')}</button></form>`
            : trade === 'pending'
              ? `<h2>Application pending</h2><p>Preview the approved buyer experience by simulating an approval.</p>
          <button class="btn primary" type="button" data-action="approve">Simulate approval ${icon('circle-check')}</button>`
              : `<h2>Place a trade order</h2><p>Demo account approved.</p>
          <form data-form="trade-order">
            <label>Quantity (kg)<input name="kg" type="number" value="1" min="1" max="500" step="1" required></label>
            ${trialAvailable ? '<label class="check"><input type="checkbox" name="trial" checked> Apply first-order 1 kg trial</label>' : ''}
            <p class="price" data-trade-price aria-live="polite">${money(tradePrice(1, trialAvailable))}</p>
            <p data-trade-rate>${money(tradePrice(1, trialAvailable))} per kg</p>
            <button class="btn primary" type="submit">Place demo trade order ${icon('arrow-up-right')}</button>
          </form>
          ${
            tradeOrders.length
              ? `<h3>Trade order history</h3><ul class="trade-orders">${tradeOrders
                  .slice()
                  .reverse()
                  .map(
                    (order) =>
                      `<li>${escapeHTML(order.id)} · ${order.kg} kg · ${money(order.total)}</li>`,
                  )
                  .join('')}</ul>`
              : ''
          }`
        }
      </div>
    </div>
  </section>`;
}
