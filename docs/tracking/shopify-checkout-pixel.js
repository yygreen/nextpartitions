// Next Partitions: GA4 tracking inside the Shopify checkout (shop.nextpartitions.com).
// Paste into Shopify admin > Settings > Customer events > Add custom pixel ("GA4 checkout"), Permission: "Not required"
// for analytics if the store has no cookie banner, then Save and Connect.
// The site (nextpartitions.com) already sends view_item, add_to_cart and begin_checkout; this pixel adds the steps that
// only happen on Shopify's checkout, ending with the purchase. It reuses the visitor's GA client id that the site puts on
// the cart as the hidden attribute "_ga_cid", so the purchase is credited to the same visitor and traffic source.
const GA_ID = 'G-4XB8G6X7LY';

const s = document.createElement('script');
s.async = true;
s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
document.head.appendChild(s);
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
gtag('js', new Date());

let configured = false;
function configure(checkout) {
  if (configured) return;
  const cid = (checkout && checkout.attributes || []).find((a) => a.key === '_ga_cid');
  gtag('config', GA_ID, Object.assign({ send_page_view: false }, cid ? { client_id: cid.value } : {}));
  configured = true;
}

const items = (checkout) => (checkout.lineItems || []).map((li) => ({
  item_id: li.variant && li.variant.id ? String(li.variant.id).split('/').pop() : undefined,
  item_name: li.title,
  item_variant: li.variant && li.variant.title,
  price: li.variant && li.variant.price ? Number(li.variant.price.amount) : undefined,
  quantity: li.quantity,
}));
const money = (m) => (m && m.amount != null ? Number(m.amount) : undefined);

analytics.subscribe('checkout_started', (e) => { configure(e.data.checkout); });

analytics.subscribe('checkout_shipping_info_submitted', (e) => {
  const c = e.data.checkout; configure(c);
  gtag('event', 'add_shipping_info', { currency: c.currencyCode, value: money(c.subtotalPrice), items: items(c) });
});

analytics.subscribe('payment_info_submitted', (e) => {
  const c = e.data.checkout; configure(c);
  gtag('event', 'add_payment_info', { currency: c.currencyCode, value: money(c.subtotalPrice), items: items(c) });
});

analytics.subscribe('checkout_completed', (e) => {
  const c = e.data.checkout; configure(c);
  gtag('event', 'purchase', {
    transaction_id: (c.order && c.order.id) || c.token,
    currency: c.currencyCode,
    value: money(c.totalPrice),
    tax: money(c.totalTax),
    shipping: c.shippingLine ? money(c.shippingLine.price) : undefined,
    items: items(c),
  });
});
