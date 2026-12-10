# nextpartitions.com site audit, 9 December 2026

What was checked: all 56 pages in the sitemap plus the shop, a product page, the cart and 7 test addresses, on a desktop and an iPhone 13 screen (Playwright); 163 internal links; redirects and old addresses; robots.txt and the sitemap; structured data; Lighthouse on the homepage, a material page, the shop and a product page.

Not checked: Search Console data, the Shopify storefront (it sits behind a password page), and sending a real order request (it would create a lead in the admin).

## A. Not working, fix first

| # | Problem | Where | Fix |
|---|---|---|---|
| 1 | **Google is told not to read the shop or any product page.** robots.txt has `Disallow: /products`, `/products/` and `/shop/`. Prices are public since 2 December and the material and mounting pages link to these pages, so 97 pages with prices cannot rank. | robots.txt | Remove the three lines once Abe confirms the shop is meant to be found. Add `/shop/toilet-partitions` and the 96 products to the sitemap. |
| 2 | **Product pages are sent with the title "Product — Next Partitions".** The real title and description only appear after the script runs. Search engines and link previews that read the first response see 96 pages with the same title. | every `/products/…` | Cause: `src/routes/products.$handle.tsx` has `ssr: false` (line 79), so the product is fetched only in the browser and the server sends the fallback title from line 88. Remove `ssr: false` so the loader runs on the server; Marc should check first whether it was set on purpose (for instance if the Shopify call fails on the server). |
| 3 | **A product address that doesn't exist answers "200 OK"** with the text "Product not found". Google treats these as real, empty pages. | `/products/anything` | Answer 404. |
| 4 | **The product page jumps while loading.** Layout shift 0.87 (good is under 0.1), largest element visible after 5.2 s, Lighthouse speed score 39 of 100. | product pages | Reserve the space for the image, options and colour swatches before the data arrives; render the product on the server. |
| 5 | **The price on the card isn't the price on the page.** The shop card shows $877.55 (powder coated); the product page opens on Solid Plastic at $1,981.50. A visitor who clicks sees the price more than double. | shop cards → product pages | Open on the material the card price belongs to, or write "From $877.55" on the card. |
| 6 | **"Request final price" is cut off on phones** ("Request final price" loses its last letter at the screen edge). | cart, phone | Let the two buttons stack or shorten the label. |
| 7 | **`/shop` and `/cart` return 404**, and the 404 page has a generic title and no "noindex". "Back to Products" suggests a `/shop` page exists. | `/shop`, `/cart` | Redirect `/shop` to `/shop/toilet-partitions`; add noindex to the 404 page. |
| 8 | **Links with choices lose them.** Opened directly, `/configurator?material=phenolic` and `/get-a-quote?material=phenolic` are redirected (307) to the same address without the choice. Clicking inside the site works (the homepage widget carries "3 stalls, phenolic" over), but a link in an email, an ad or a bookmark opens the configurator empty. `/configurator` also has no H1. (Corrected 9 Dec: `/configurator` is the real configurator now and `/get-a-quote` is a page with four ways to get a price.) | `/configurator`, `/get-a-quote` | Keep the parameters on first load. |
| 9 | **The link preview image is the same Lovable screenshot on 55 of 56 pages** (and on product pages). Shared links on LinkedIn, WhatsApp or Slack all look alike. | `og:image` | Use the page's own main image; product pages use the product drawing. |

## B. Tracking: one thing changed under our pull request

The cart no longer sends the buyer to the Shopify checkout. It ends in a form, "Request final price" (name, email, phone, company, delivery ZIP, lift-gate, residential, note → "Send order request"), and the price with freight follows by email with a link to pay.

- Our pull request fires `begin_checkout` on the old checkout button. It needs to fire `generate_lead` (with the cart value) on "Send order request" instead, and send the attribution with that form, as it does for the three other forms.
- The purchase itself now happens from an emailed payment link, so the Shopify pixel still records it, but the visit that paid is a new one from email. The attribution stored with the order request is what connects the sale to the first visit.

I'll change this when the branch moves to Marc's new repository.

## C. SEO settings

**Addresses (slugs)**
- Product slugs carry leftovers from copying: `…corner-right-hand-ada-copy`, `…free-standing-left-hand-ada-2`. Clean them before the pages are opened to Google, since changing them later needs redirects.
- Product slugs are inconsistent in word order: the name says "Left Hand Between Walls", the slug says `between-walls-left-hand`. Harmless, but pick one.
- `/Partitions` (capital letter) answers 200 instead of redirecting to `/partitions`. The canonical tag points to the right page, so this is low risk.
- Working as they should: http → https, www → no www, `/brands/ammco` → `/brands/aamco` (301), trailing slash, tracking parameters removed from the canonical.
- The material chosen on a product page and the filters chosen in the shop aren't in the address. A link to "3 stalls, ADA" or to the stainless version of a product can't be shared, bookmarked or used in an ad, and the back button loses the filters.

**Titles and descriptions**
- Too long (cut off in results): `/guides/installation-instructions` (80 characters), `/send-plans` (65), `/industries/public-restrooms` (63).
- 12 descriptions are over 160 characters.
- Product descriptions are the first 160 characters of the body text and stop mid-word ("…engineered for fast flow, c").

**Sitemap**
- Only the 6 blog posts carry a last-changed date.
- Shop and products missing (see A1). `/configurator` shouldn't be in it.

**Structured data**
- The breadcrumb markup appears twice on 20 pages (6 brand pages, 6 industry pages, `/service-area`, `/blog` and the 6 posts).
- `/faq` has no FAQ markup; the homepage has none either.
- Product pages have Product markup with a price. Good. It shows the price of the default material only.
- 5 material pages carry Product markup; check each has a price now that prices are public, or Google reports them as errors.

**Other**
- 333 of 389 images have no width and height in the code.
- `/guides` has 4 images without a description.
- Thin pages (little text): `/about`, `/contact`, `/send-plans`.
- No broken internal links, no broken images, no script errors on any valid page.

## D. Shop page (collection), UX and UI

What works: 96 products, filters by stalls, ADA, layout; four grid views; images load only when scrolled to; filters work on phone and desktop.

To improve:
1. **96 products on one page with no sorting, no search and no paging.** On a phone the page is 54,000 pixels long (about 65 screens).
2. **Product names are nearly identical** ("Bathroom Partitions – 2 Stalls – Right Hand In Corner ADA", "… Left Hand Between Walls ADA"). The difference is at the end and gets cut on small cards. Lead with what differs: "2 stalls · In corner · Right hand · ADA".
3. **Every card description starts with the same sentence** ("Upgrade your restroom facility with the Next Partitions…"). Replace it with facts: stall sizes, what's in the box.
4. **The page opens on ADA layouts for 2 stalls.** Most buyers start from the number of stalls. Sort by stalls, or ask "How many stalls?" above the grid.
5. **On phones the filter panel opens above the products** and pushes them down several screens; there is no "Show 16 results" button. A slide-in panel with that button is the usual pattern.
6. **Chosen filters aren't shown as removable chips** and there is no "Clear all".
7. **No breadcrumb** (Home > Shop > Toilet Partitions), on the shop or on product pages.
8. **The eye icon on phone cards has no label.** It isn't clear what it does.
9. **Lighthouse flags 96 contrast failures**: the grey description text on the cards is too light.
10. The first response takes about 2.8 s longer than it should (server wait), speed score 58.

## E. Product page, UX and UI

What works: clear price, "per complete stall setup", freight explained, five materials and four mountings switch the price at once, colour swatches with names, sticky price and button on phones, related products, spec blocks.

To improve:
1. **"Add to Cart" is faded and dead until a colour is picked**, and the only hint is one small grey line under the swatches. On a phone the sticky button looks broken, because the swatches are far below. Make the button active and scroll to the swatches with "Choose a colour" when it's tapped.
2. **The picture never changes.** It stays orange whatever material and colour are chosen. At least show the chosen colour as a larger sample with its name.
3. **One picture only.** No dimensioned drawing, no photo of the real material, no hardware close-up. Competitors show the plan with measurements.
4. **Measurements are a sentence, not a table** ("36" W x 60" D compartments"). Add: total width the kit covers, door width, panel height, what can be trimmed on site. This is the question that stops people from buying partitions online.
5. **"Add to Cart" leads to "Request final price"**, not to payment. The button and the "Secure checkout" badge promise something else. Say it up front: "Add to order request" or a line under the button, "You'll get the final price with freight by email within 1 business day, then pay".
6. **Lead time is missing.** Abe's Quick Ship promise (48 hours on the stocked versions) belongs next to the price.
7. **No returns or warranty line**, no reviews.
8. **"Recommended Applications" and the hardware block are the same on every product.** Fine for buyers, weak for search: 96 pages share most of their text.
9. **"Back to Products" is the only way up**; add the breadcrumb.
10. The order form on phones is long but well built (right keyboard for each field, autofill names set).

## F. Speed and accessibility (Lighthouse, phone)

| Page | Speed | Accessibility | SEO | Largest element | Layout shift | Page weight |
|---|---|---|---|---|---|---|
| Homepage | 82 | 83 | 100 | 2.4 s | 0 | 4.2 MB |
| Solid Plastic page | 93 | 87 | 100 | 2.5 s | 0 | 1.7 MB |
| Shop | 58 | 83 | 66 | 4.4 s | 0 | 1.1 MB |
| Product page | 39 | 85 | 69 | 5.2 s | 0.87 | 1.5 MB |

- **Homepage images are about 3 MB heavier than needed.** Serve them in WebP or AVIF at the size shown.
- Render-blocking files cost about 0.6 s on every page; about 185 KB of script is loaded and not used.
- HTML is sent with "no-cache", so every visit re-downloads the page.
- On every page: one button and one link without a name for screen readers (the menu button and the email icon in the top bar on phones), low-contrast text (13 places on the homepage), headings that skip a level on the homepage and shop.
- Phones: no sideways scrolling anywhere. Many small tap targets (100+ on several pages) and very small text on `/brands/aamco`, `/brands/asiglobal`, `/partitions/plastic-laminate` and `/service-area`.
- Security headers: HSTS is set; no content security policy and no frame protection.

## G. Order of work

1. Decide with Abe that the shop should be found on Google, then A1 to A3 together (robots.txt, server titles, real 404). Clean the `-copy` and `-2` slugs first.
2. A4 to A6: the three things a buyer notices (jumping page, price mismatch, cut-off button).
3. B: move the tracking to the order request form.
4. E1, E4, E5, E6: colour hint, measurements, honest button label, lead time.
5. D1 to D6: shop sorting, names, phone filters.
6. C and F: titles, sitemap dates, duplicate breadcrumbs, image weight.

## H. Material and mounting pages: gallery, card size, colours (added after a second look)

**Stray photo gallery on all five material pages.** Between the stall-kit grid and the colours there is a photo gallery (previous / next arrows) that is 712 px wide and sits against the left edge of a 1,290 px column. It has no heading and no caption, and the right half of the row is empty. It reads as a leftover from the layout before the kit grid was added. Either give it a heading ("Solid plastic in real restrooms") and the full width with 2 or 3 photos side by side, or move it into the hero and remove it here.

**Text and cards too small.**

| Element | Size now | Suggested |
|---|---|---|
| Colour names under the swatches (material pages) | 9 px, 8 px on powder coated | 13 px, two lines allowed |
| Feature cards ("100% Waterproof", "25-Year Warranty" …) | 11 px body text | 14 to 15 px |
| Kit card description | 13 px, light grey, cut after two lines | 14 to 15 px, darker, or replace with two facts |
| Kit card title | 15 px, four cards in a row | three in a row, or 16 to 17 px |
| Shop page: 22,700 of 30,600 characters are 13 px | | 15 px base |
| Table cells on phones | 12 px | 14 px |

The body text on the same pages is 18 px, so the cards and swatches look like a different site next to it. Four kit cards in a row at 1,366 px leaves each card about 310 px, which is why the names break after "Right" and the differences get cut.

**Colours for a physical product.**

On material pages the swatches are 100 px tiles with 9 px names; nothing happens on click. On product pages they are 52 px buttons with the name only as a tooltip, which never shows on a phone, and the product picture stays orange whichever colour is picked.

1. **Large preview of the chosen colour.** On click, show the swatch at 400 px or more next to the picture, with name, manufacturer code and finish (smooth, orange peel, hammered). The textures on HDPE (speckle, hammered, bark) can't be judged at 52 px.
2. **Recolour the drawing.** The isometric drawings use one flat orange for panels and doors. Tinting that area with the chosen colour (or its texture) is a small change and gives the buyer the stall in their colour.
3. **Show the name in text,** under the swatches, as soon as one is picked ("Colour: Hunter Green"), and group the swatches (solids, speckles, textures, wood looks).
4. **One real photo per colour family** where the manufacturer provides one. A rendering sells the layout; a photo sells the surface.
5. **A line that colours on screens differ from the real panel.** No sample chips for now (decided 2026-12-09), so no sample offer on the page; revisit if Abe starts sending samples.
6. **Make the swatches on material pages clickable:** click opens the large preview and "See stall kits in this colour" carries the colour into the product page.
7. Say which colours are in the Quick Ship programme and which add lead time, once Abe gives the list.

## I. Second pass: homepage, quote paths, service area, forms (9 December)

**Promises that contradict each other.** A buyer who reads two pages gets two answers.

| Topic | What the site says | Where |
|---|---|---|
| How fast a quote comes | "Instant pricing" and "Instant quote" | homepage |
| | "within 2 business hours" for standard setups | sidebar box on material, mounting, guide pages |
| | "24–48 hours" | 36 pages |
| | "1–2 day quote turnaround", "within one business day" | `/service-area`, `/send-plans`, cart |
| | "within 24 hours" | `/contact` |
| Freight | "Standard curbside freight included" | `/service-area` |
| | "Freight is priced for your delivery address", added after the order request | cart, product pages |
| | "No hidden fees or markups", "Real pricing" | homepage |
| Number of materials | "6 Material Options" | homepage counter |
| | five materials everywhere else, and five on the same homepage | |
| HDPE warranty | "25-Year Warranty" in the feature card and "5-year warranty" in the text | `/partitions/solid-plastic-hdpe` |
| Lead time | "2–4 weeks" on five industry pages, "3–5 weeks" on public restrooms, nothing on product pages | |

Abe should set one answer for each (quote time, freight, lead time, warranty by brand) and the site should say it once, the same way. "Freight included" next to a freight charge is the one to fix first.

**Homepage**
1. "Trusted by Commercial Projects Nationwide" shows three counters (5+ brands, 50 states, 6 materials) and no proof: no customer names, project photos, reviews or numbers of orders.
2. The "Configure Your Partitions" box: the "How many stalls?" card is half empty next to the material card. Add the layout question there or make the two cards equal.
3. No button leads to the shop. "Browse Materials" goes to the material overview; the 96 priced kits are two clicks away. The quote page lists "Shop ready-made kits" as option 1, so the homepage should too.
4. The brand logos (ASI, Scranton) are 2,064 px wide files shown at 171 px. Same on other pages: a 2,400 px photo shown at 357 px in the sidebar box of nearly every page. This is most of the image weight from section F.
5. Five material cards sit in rows of three and two; the phone menu has no phone number or shop link inside it.

**Quote page and configurator**
1. `/get-a-quote` now offers four ways (shop kits, configurator, send plans, call). Clear and short. Good.
2. Configurator on phones: the seven steps are numbers only, with no names, so nobody knows what steps 3, 4 and 7 are. The orange preview button floats over the text ("Recommended for h…" is covered).
3. The step is called "Select Bracing"; every other page calls it "mounting style". Use one word.

**Service area page**
1. The 51 state tiles look like buttons and aren't links. Until the city pages go live they should look like a plain list; afterwards they link to the state pages.
2. Seven states are dark on the map (CA, UT, TX, IL, PA, GA, DC) and the legend only explains orange. If they are warehouse states, say so; the text says "6 regional warehouses" and seven are marked.
3. "Every zip code is serviceable", including Alaska and Hawaii: confirm with Abe.

**Forms**
1. The contact form has no labels, only grey placeholder text that disappears when typing. Screen readers get nothing, and people lose track of which field they are in. The order request form in the cart does this correctly.
2. External links in guides and FAQ (access-board.gov, ada.gov, bobrick.com …) open in the same tab and take the reader off the site.

**Other**
1. The gallery photo on the material pages is a 540 px file stretched to 712 px, so it is blurry as well as misplaced (section H).
2. On phones, long tables on guide and material pages leave empty bands of 260 to 320 px while scrolling sideways.
3. Headings skip levels on `/contact` and `/about` (H1 straight to H3).

## J. Main navigation (desktop): why it feels jumpy

Measured on the four menus (Partitions, Mounting Styles, Hardware & Parts, Resources):

1. **Opens the instant the mouse touches a menu word** (about 10 ms, no delay, no fade). The panel is the full width of the screen and 360 to 500 px tall. Moving the mouse from the top of the browser down to the page crosses the menu words, so a panel covering half the screen flashes open and stays for about 0.2 s. Tested: a quick pass through the header leaves the menu open over the page.
2. **Each menu has a different height:** 497, 431, 497 and 364 px. Sliding along the four words makes the panel's bottom edge jump up and down by as much as 133 px, with the content swapped at once. This is the "jumping".
3. **Clicking does the opposite of what you expect.** Hovering opens the menu; the click that follows closes it. A second click opens it again. Anyone who points and clicks, as most people do, sees the menu flash and vanish.
4. **The menu words aren't links.** Clicking "Partitions" never goes to `/partitions`; the overview is only reachable through "All Partitions" inside the panel.
5. **Escape doesn't close the menu** when it was opened with the keyboard.
6. The box on the right of the Partitions panel is mostly empty and says "Compare all 6 materials" (there are five).

Fix, in this order:
- Open on hover only after the mouse rests on the word for about 150 ms; keep the short close delay. A quick pass no longer triggers it.
- Make the click consistent: click opens and keeps open (and hover never closes on click), or the word is a link to its overview page.
- Give all four panels the same height, or use small dropdowns under each word instead of a full-width panel. Fade in over about 120 ms.
- Close on Escape and on click outside.

## K. Search Console (read in the browser, 9 December; data to 7 December)

**The main finding: Google knows 27 pages of the site and none of the pages that sell.**

- 24 pages indexed, 3 not. Indexed are guides, brand, hardware, industry and mounting pages. "Unknown to Google": all five material pages (`/partitions/…`), `/get-a-quote`, `/configurator`, the shop and every product.
- **The sitemap was last read on 13 July 2026**, with 46 pages. It now lists 56. Inspected pages show "Temporary processing error" under sitemap discovery. Only 4% of Google's crawling is looking for new pages.
- Checked from our side: the sitemap answers correctly to Googlebot (valid XML, 56 addresses), and the homepage's raw HTML links to all five material pages. Nothing on the site blocks them. Google has simply not come back for new addresses: the site has **zero external links**, so it has no reason to crawl deeper.
- So the robots.txt block on the shop (A1) is real but not what holds things back today: even pages that are open aren't found.

**Numbers**

| | Last 28 days | Previous 28 days | Last 3 months |
|---|---|---|---|
| Clicks | 18 | 26 | 57 |
| Impressions | 5,080 | 2,600 | 8,330 |
| Click rate | 0.4% | 1% | 0.7% |
| Average position | 29.3 | 32.4 | 30.4 |

- Impressions doubled; clicks didn't, because nearly everything ranks on page 3 to 5.
- Three guides carry 77% of impressions: stall dimensions (1,638, position 21), ADA compliance (1,468, position 39), standard sizes (810, position 25). `/hardware` has 608 at position 38.
- The homepage gets a third of all clicks (6 of 18) from 56 impressions: people searching the name.
- Closest to page 1: "how many stalls does a commercial restroom need" (position 6, 21 impressions, 0 clicks), `/industries/community-centers` (position 15), "church restroom partitions" (21), "metpar partitions" (22), `/brands/metpar` (21).
- 68% of impressions are on desktop. 80% from the United States.

**Problems**

1. `/industries/restaurants` is marked "Soft 404" (15 November) and lost most of its impressions (79 → 22). The page answers normally today with 900 words, so it was probably caught while broken. Needs a fresh inspection and "Request indexing".
2. Core Web Vitals: no data (too few visitors).
3. Structured data: only Breadcrumbs is recognised (19 valid). No FAQ or Product reports, because those pages aren't indexed or carry no markup.
4. Google Analytics isn't linked to Search Console.
5. Our login is not a verified owner, so users and ownership can't be seen.
6. 59% of Google's requests are for script files, 22% for pages.
7. No manual action, no security issue.

**What to do**

1. Resubmit `sitemap.xml` in Search Console (needs full or owner rights).
2. Request indexing by hand for the pages that sell, about 10 a day: `/partitions`, the five material pages, `/get-a-quote`, `/mounting-styles/overhead-braced`, `/guides`, `/contact`; then the rest of the sitemap.
3. Inspect `/industries/restaurants` again and request indexing.
4. Have Abe or Marc add our login as an owner, and link the GA4 property.
5. External links: the manufacturer dealer listings Abe asked for, and the trade directories (ours, not started). This is what makes Google come back on its own.
6. Open the shop to Google (A1 to A3) only after the product titles and 404 are fixed, then add the products to the sitemap.
7. Content: the three guides already have the demand. Moving stall dimensions from position 21 and standard sizes from 25 to page 1 is worth more than any new page.
