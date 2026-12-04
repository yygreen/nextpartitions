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

Not done yet: Google Ads conversion import and Tag Manager (only needed if ads or more tags come later).
