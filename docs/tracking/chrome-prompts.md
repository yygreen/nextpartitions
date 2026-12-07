# Claude in Chrome prompts: tracking setup (December 7, 2026)

Paste one prompt at a time into Claude in Chrome while signed in to the account named. Each prompt says what to change, what to leave alone and what to report back. None of them asks for or stores passwords or keys.

## 1. Shopify: add the GA4 checkout pixel

Needs: Shopify admin for the Next Partitions store (shop.nextpartitions.com), with permission to manage Customer events. **We don't have Shopify admin access (2026-12-07):** Marc or Abe runs this prompt, or pastes the code from shopify-checkout-pixel.js by hand. Until then, online purchases aren't recorded in GA4 (view_item, add_to_cart and begin_checkout still are).

```
Open the Shopify admin for the Next Partitions store. Go to Settings > Customer events.

1. Check whether the "Google & YouTube" app (or any other pixel) already sends GA4 events for property G-4XB8G6X7LY. If it does, stop and tell me which one: we must not send purchases twice.
2. Otherwise click "Add custom pixel", name it "GA4 checkout", and paste the code below exactly as given, replacing any sample code.
3. Under Customer privacy / permission, choose "Not required" (no cookie banner on this US store) and data sale "Data collected does not qualify as data sale".
4. Click Save, then Connect.
5. Report back: the pixel's status (Connected), and a screenshot of the Customer events list.

Don't change any other settings, apps or pixels.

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
```

## 2. GA4: key events, domains and referrals

Needs: GA4 admin (Editor) on the property with measurement ID G-4XB8G6X7LY.

```
Open Google Analytics, property with measurement ID G-4XB8G6X7LY (nextpartitions.com).

1. Admin > Data display > Events (or Key events): mark "purchase" and "generate_lead" as key events. If generate_lead isn't listed yet (it appears after the first lead), create it under Key events > New key event with the exact name generate_lead.
2. Admin > Data streams > the web stream > Configure tag settings > Configure your domains: add nextpartitions.com and shop.nextpartitions.com (match type "contains"), save.
3. Same tag settings > List unwanted referrals: add, each with "Referral domain contains": shop.nextpartitions.com, checkout.shopify.com, shop.app, paypal.com. Save.
4. Admin > Data collection: confirm Google signals is on (turn it on if it's off and the account owner agrees).
5. Report back what was already set, what you changed, and anything you couldn't change.

Don't delete events, change the data retention, or link or unlink any other products.
```

## 3. GA4: check the events arrive (after PR #6 is live)

```
Open Google Analytics for G-4XB8G6X7LY and go to Admin > DebugView (or Reports > Realtime).
In a second tab open https://nextpartitions.com/shop/toilet-partitions?utm_source=test&utm_medium=test&utm_campaign=tracking-check , open any product, pick a colour, add it to the cart and click Checkout. Do not enter any payment details and do not place an order. Close the checkout tab.
Back in GA4, report which of these events appeared in the last 30 minutes: view_item, add_to_cart, begin_checkout. Then open https://nextpartitions.com/contact and click the phone number link once (cancel the call dialog), and report whether click_phone appears.
```

## 4. Google Ads: auto-tagging and the GA4 link

Needs: the Google Ads account for Next Partitions. **Not needed yet: no ads are running (2026-12-07).** Run this before the first campaign starts, so every ad click carries its gclid from day one.

```
Open Google Ads for the Next Partitions account.
1. Admin > Account settings > Auto-tagging: make sure "Tag the URL that people click through from my ad" is ticked. Tick and save if it isn't.
2. Tools > Data manager (or Linked accounts) > Google Analytics (GA4): check whether property G-4XB8G6X7LY is linked. If not, report it; don't link it without asking.
3. Goals > Conversions: list the conversion actions that exist (name, source, status). Don't create or remove any.
Report back what you found and changed.
```

## 5. Microsoft Ads (only if the account exists)

```
Open Microsoft Advertising for the Next Partitions account. Settings > Account level options > Auto-tagging of Microsoft Click ID: set to "Add Microsoft Click ID to URLs" and save. Report the setting before and after. Change nothing else.
```

## 6. Google Business Profile: tag the website link

Needs: manager access to the Next Partitions Google Business Profile.

```
Open the Google Business Profile for Next Partitions (search "my business" while signed in, or business.google.com).
Edit profile > Contact > Website. Set it to:
https://nextpartitions.com/?utm_source=gbp&utm_medium=organic-profile&utm_campaign=profile
Save. If there's an appointment or quote link field, set it to:
https://nextpartitions.com/get-a-quote?utm_source=gbp&utm_medium=organic-profile&utm_campaign=quote-link
Report the old and new values. Change nothing else on the profile.
```

## 7. Check a real lead shows its source (after PR #6 is live)

Needs: an admin login for nextpartitions.com/admin.

```
Open https://nextpartitions.com/admin and go to Submissions. Find the newest quote or contact submission. Report the value in the "Source" column (if the column isn't shown, add it with the column picker), and open the row to check that the details include an "attribution" section. Don't edit or delete any submission.
```
