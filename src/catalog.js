export const shop = '/our-ube';
export const productPath = '/our-ube/natural-ube-powder';
export const brand = {
  email: 'hello@ubeba.co.uk',
  address: '3F1 Third Floor, 3 Hill Street, New Town, Edinburgh EH2 3JP',
  instagram: 'https://www.instagram.com/ubeba_/',
  tiktok: 'https://www.tiktok.com/@ubebalimited',
};

export const variants = {
  '100g': { price: 1299, format: '1 × 100 g pouch' },
  '200g': {
    price: 2499,
    format: '2 × 100 g pouches',
    image: 'pouch-200g.webp',
  },
  '300g': {
    price: 3699,
    format: '3 × 100 g pouches',
    image: 'pouch-300g.webp',
  },
  '1kg': { price: 7999, format: '1 kg total', demo: true },
};

export const giftAmounts = [25, 50, 100, 150, 200];
export const gbp = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
});
export const money = (pence) => gbp.format(pence / 100);
export const tradePrice = (kg, trial) =>
  trial && kg === 1 ? 5000 : kg >= 15 ? 5500 : 6000;
export const maxQuantity = 99;
export const productName = 'Natural Ube Powder';

export function cartItem(id) {
  if (Object.hasOwn(variants, id)) {
    const { price, format, demo } = variants[id];
    return {
      title: productName,
      subtitle: format + (demo ? ' · Demo price' : ''),
      price,
    };
  }
  const amount = id.startsWith('gift-') ? Number(id.slice(5)) : 0;
  if (amount >= 100 && amount <= 50000 && Number.isInteger(amount)) {
    return {
      title: 'Ubeba eGift Card',
      subtitle: money(amount) + ' gift value',
      price: amount,
      gift: true,
    };
  }
  return null;
}
