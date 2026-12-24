import { cartItem, maxQuantity } from './catalog.js';

// Browser-only persistence. Replace this boundary with WooCommerce services for production.
const key = 'ubeba-demo-v1';
const initialState = () => ({
  cart: {},
  orders: [],
  tradeOrders: [],
  account: false,
  trade: 'none',
});

export function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === 'object') {
      const cart = Object.fromEntries(
        Object.entries(saved.cart || {}).filter(
          ([id, qty]) =>
            cartItem(id) &&
            Number.isInteger(qty) &&
            qty > 0 &&
            qty <= maxQuantity,
        ),
      );
      return {
        cart,
        orders: Array.isArray(saved.orders) ? saved.orders : [],
        tradeOrders: Array.isArray(saved.tradeOrders) ? saved.tradeOrders : [],
        trade: ['pending', 'approved'].includes(saved.trade)
          ? saved.trade
          : 'none',
        account: saved.account === true,
      };
    }
  } catch {}
  return initialState();
}

let session = readState();
export const state = () => session;
export function updateState(update) {
  session = update(session);
  try {
    localStorage.setItem(key, JSON.stringify(session));
  } catch {}
}
window.addEventListener('storage', (event) => {
  if (event.key === key || event.key === null) {
    session = readState();
    window.dispatchEvent(new Event('ubeba:storage'));
  }
});

export function setQuantity(id, quantity, append = false) {
  if (!cartItem(id) || !Number.isInteger(quantity)) return;
  updateState((current) => {
    const cart = { ...current.cart };
    const total = Math.min(
      maxQuantity,
      quantity + (append ? cart[id] || 0 : 0),
    );
    if (total <= 0) delete cart[id];
    else cart[id] = total;
    return { ...current, cart };
  });
}
export const cartLines = () =>
  Object.entries(session.cart).map(([id, quantity]) => ({
    id,
    quantity,
    ...cartItem(id),
  }));
export const cartCount = () =>
  cartLines().reduce((count, line) => count + line.quantity, 0);
export const subtotal = () =>
  cartLines().reduce((sum, line) => sum + line.quantity * line.price, 0);
