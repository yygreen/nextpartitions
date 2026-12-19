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

## 8. Search Console inspection (read only)

```
Open Google Search Console (https://search.google.com/search-console) and select the property for nextpartitions.com. If there is both a Domain property and a URL-prefix property, use the Domain property and tell me which ones exist.

This is a read-only inspection. Do not change any setting, do not submit or remove sitemaps, do not request indexing, do not validate fixes, do not add or remove users. If a step would change something, skip it and tell me.

Collect the following and report it back as plain text with the exact numbers and dates you see. Where a list is long, give the first 25 rows.

1. Overview: the date the property started collecting data, and any message or warning shown at the top.

2. Performance > Search results, last 28 days, and again for the last 3 months:
   - total clicks, impressions, average CTR, average position
   - top 25 queries by impressions, with clicks, impressions, CTR and position
   - top 25 pages by impressions, with the same four numbers
   - the split by device (desktop, mobile, tablet)
   - the split by country, top 5
   - compare the last 28 days with the previous 28 days: clicks and impressions, up or down, and the 10 pages that lost the most impressions

3. In Performance, filter Page by "/products/" and then by "/shop/": are there any impressions or clicks at all? List the pages if yes.

4. Indexing > Pages:
   - number of indexed pages and number not indexed
   - every reason listed under "Why pages aren't indexed" with its page count
   - open each of these reasons if present and list up to 25 example URLs: "Blocked by robots.txt", "Soft 404", "Not found (404)", "Crawled - currently not indexed", "Discovered - currently not indexed", "Duplicate without user-selected canonical", "Alternate page with proper canonical tag", "Page with redirect", "Excluded by 'noindex' tag"
   - under "Indexed, though blocked by robots.txt" (it may appear lower on the page as a warning), list the URLs

5. Indexing > Sitemaps: every submitted sitemap with status, last read date and discovered pages. Open the sitemap and note how many of its pages are indexed.

6. URL Inspection (inspect only, do not press "Request indexing") for each of these, and report: is it on Google, the Google-selected canonical, the user-declared canonical, last crawl date, crawled as (mobile or desktop), and whether crawling was allowed:
   - https://nextpartitions.com/
   - https://nextpartitions.com/partitions/solid-plastic-hdpe
   - https://nextpartitions.com/shop/toilet-partitions
   - https://nextpartitions.com/products/bathroom-partitions-2-stalls-between-walls-left-hand-standard
   - https://nextpartitions.com/configurator
   - https://nextpartitions.com/get-a-quote
   - https://nextpartitions.com/blog/news
   - https://nextpartitions.com/service-area
   For the product page, also open "View crawled page" and tell me the text of the <title> tag Google saw.

7. Experience > Core Web Vitals: number of good, needs-improvement and poor URLs for mobile and for desktop, and the issue names with example URLs. If it says "Not enough data", say so.

8. Enhancements (left menu, under "Shopping" and "Enhancements"): for each report that exists (Breadcrumbs, FAQ, Product snippets, Merchant listings, Review snippets, Videos, and any other), give valid items, invalid items, and each error or warning name with its count and up to 5 example URLs.

9. Security & Manual actions: open both "Manual actions" and "Security issues" and report what each says.

10. Links: total external links, top 10 linked pages, top 10 linking sites, top 10 linking texts.

11. Settings: 
    - Crawl stats: total crawl requests in the period, average response time, the "By response" split (200, 301, 302, 404, 5xx with percentages), and any host status problem
    - robots.txt report: the fetched files, status and date
    - Users and permissions: how many users and with which roles (no email addresses, only the count per role)
    - Associations: which Google Analytics or other properties are linked

End with a short list of anything that looked wrong or surprising to you, and a list of anything you could not open.
```

## 9. Cloudflare inspection for nextpartitions.com (read only)

```
I'm logged in to Cloudflare in this browser. Inspect the setup for the domain nextpartitions.com and report back. This is READ ONLY: do not add, edit, delete, pause, purge or toggle anything, do not click any Save, Add, Create, Delete, Enable or Disable button, and do not start any purchase or plan change. If a page asks for confirmation of a change, cancel and move on. Never reveal or copy API tokens, keys or passwords; if a page shows one, do not open or copy it.

Start at https://dash.cloudflare.com

1. Account
   - Which account(s) can this login see? Give each account's name.
   - Which account holds nextpartitions.com? If the domain is not in any account, say so and stop.
   - Open Manage Account > Members: how many members, and each one's role. Give names or email domains only (e.g. "someone @gmail.com, Super Administrator"), not full email addresses. What role does MY login have?
   - Which other domains are in the same account (names only)?

2. Domain overview (nextpartitions.com)
   - Plan (Free, Pro, ...), status (Active?), and the two nameservers Cloudflare shows.
   - Is the domain registered through Cloudflare Registrar, or elsewhere?

3. DNS > Records: list EVERY record in a table with these columns:
   Type | Name | Content (target) | Proxy status (Proxied / DNS only) | TTL
   Include A, AAAA, CNAME, MX, TXT, NS, SRV, CAA and anything else. For TXT records give the full text (SPF, DKIM, DMARC, verification codes are fine to copy; they are public).
   Then answer: is there already a record named "installers", "www", "app", "staging" or a wildcard "*"?

4. SSL/TLS
   - Overview: the encryption mode (Off / Flexible / Full / Full (strict)).
   - Edge Certificates: which certificates are listed and their status; "Always Use HTTPS" on or off.
   - Custom Hostnames (under SSL/TLS, if the menu exists): is anything listed?

5. Rules (open each that exists in the menu and list what is configured, or "none"):
   - Redirect Rules, Bulk Redirects, Page Rules, Transform Rules, Origin Rules, Cache Rules, Configuration Rules.
   For each rule: its name, what it matches, what it does, and whether it is enabled.

6. Workers and Pages
   - Under the domain: Workers Routes. List each route pattern and the Worker it runs, or "none".
   - Under the account: Workers & Pages. List every Worker or Pages project by name, with any custom domain attached to it.

7. Email
   - Email Routing: enabled or not; if enabled, how many routing addresses (count only, no addresses).

8. Security and speed (only what is switched on)
   - Security > WAF custom rules and rate limiting rules: count and names.
   - Security > Bots: Bot Fight Mode on or off.
   - Caching > Configuration: caching level and browser cache TTL.
   - Speed: anything switched on that changes pages (Rocket Loader, Auto Minify, Early Hints).

9. Recent changes
   - Manage Account > Audit Log: the last 15 entries for nextpartitions.com: date, what changed, and who (name or email domain only). If the audit log is not available on this plan or role, say so.

Report format: one section per number above, tables where asked, and "not available" or "none" where a page does not exist or is empty. End with:
   a) a short list of anything that looked wrong, unusual or risky,
   b) a list of pages you could not open and why,
   c) one line confirming that you changed nothing.
```

Paste the report back to Claude Code. It decides how the installer directory gets its address (subdomain record, or the `/installers/` path through a Worker route).
