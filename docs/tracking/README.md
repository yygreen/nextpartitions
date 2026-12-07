# Tracking: GA4 events and the Shopify checkout (December 4, 2026)

GA4 property: G-4XB8G6X7LY, loaded with gtag on every page of nextpartitions.com (no Tag Manager). The shop checkout runs on Shopify at shop.nextpartitions.com (one-page checkout: contact, delivery, shipping method, payment; express buttons for Shop Pay, PayPal and Google Pay). Before this change no Google tag loaded on the checkout, so purchases were not measured, and the site sent no events beyond page views.

## Site events (site-ga4-events.patch, for Marc's repo)

| Event | When | Key details |
|---|---|---|
| view_item | Product page opens | product, variant, price |
| add_to_cart | Add to cart | product, variant, colour, price, quantity |
| begin_checkout | Checkout button in the cart | cart value and items |
| generate_lead | Quote request sent (configurator) | lead_source=configurator, estimated value, material, mounting, rooms |
| generate_lead | Contact form sent | lead_source=contact_form |
| generate_lead | Parts request sent | lead_source=parts_request, brand |
| configurator_step | Each configurator step reached | step_number (shows where people drop out) |
| click_phone / click_email | Any tel: or mailto: link | page |
| file_download | Any PDF link | file, page |

The cart also carries the visitor's GA client id as a hidden cart attribute (_ga_cid) so the checkout pixel can credit the purchase to the same visitor. Tested locally on 2026-12-04: view_item, add_to_cart, begin_checkout and click_phone fire with the right values; type check passes.

## Checkout events (shopify-checkout-pixel.js, pasted in Shopify)

Shopify admin > Settings > Customer events > Add custom pixel. Sends add_shipping_info, add_payment_info and purchase (order id, total, tax, shipping, items). Alternative: Shopify's Google & YouTube app connected to the same GA4 property; use one or the other, not both, or purchases count twice.

## In GA4 after it is live

1. Mark purchase and generate_lead as key events (Admin > Events). purchase is usually marked already.
2. Admin > Data streams > the web stream > Configure tag settings > Configure your domains: add nextpartitions.com and shop.nextpartitions.com.
3. Admin > Data streams > List unwanted referrals: add shop.nextpartitions.com, checkout.shopify.com, shop.app, paypal.com, so returns from payment don't start a new session.
4. Check DebugView with a test order (Shopify test mode or a 100% discount code).

## Attribution (added December 7, 2026, same PR)

Every visit's UTM tags, ad click ids (gclid, gbraid, wbraid, msclkid, fbclid), referring site and landing page are kept for the first visit and the latest campaign or referral visit (90 days, browser storage only). They are sent with each quote, contact and parts request (stored in form_submissions.payload.attribution, shown as a Source column in admin submissions and a Source line in Abe's notification emails) and with the Shopify cart as hidden attributes (_first_*, _last_*, _ga_cid). Tested in a browser: a Google Ads arrival stays the first touch through internal pages, a later Bing visit becomes the last touch, the contact form and cart carry both. Tagging rules for our own links: utm-tagging.md.

GA4 settings run 2026-12-07 (Claude in Chrome, prompt 2): key events purchase and generate_lead; domains nextpartitions.com and shop.nextpartitions.com; unwanted referrals shop.nextpartitions.com, checkout.shopify.com, shop.app, paypal.com, plus nextpartitions.myshopify.com (16 self-referral sessions in 7 days); generate_lead created as a key event with no default value (GA pre-fills $1, which would add made-up revenue); published as container version 2, "Cross-domain + unwanted referrals (Shopify/PayPal)", 07.12.2026 11:17. commercial-partitions-a321f.myshopify.com (the store's other Shopify domain, used by the site's cart) added as a sixth unwanted referral and published as version 3, 07.12.2026 11:25. Ignored on purpose: lovable.app preview domains suggested in the domain list. Referrals recorded before the change stay as they are. **Google signals left off on purpose:** with low traffic it would make GA4 withhold small report rows (data thresholds), no ads are running, and it commits to Google's advertising features policy (privacy policy wording). Revisit when Google Ads starts: then turn it on for remarketing and set Reporting identity to device-based.

Status 2026-12-07: we have no Shopify admin access, so the checkout pixel goes to Marc or Abe; no Google Ads campaigns are running, so auto-tagging and conversion import wait for the first campaign.

Not done yet: Google Ads offline conversion upload (needs the Ads account and closed-deal data from Abe), Tag Manager. A cookie notice isn't needed: the site serves US buyers, and storing click ids needs a notice only for EU visitors (agreed 2026-12-07). Revisit if the site ever targets the EU.
