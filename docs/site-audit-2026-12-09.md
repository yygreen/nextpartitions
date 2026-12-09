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
| 8 | **Internal links still point to `/configurator?…`**, which redirects (307, temporary) to `/get-a-quote?…`. `/configurator` is also in the sitemap and has no H1. | material and mounting pages, sitemap | Link straight to `/get-a-quote`, make the redirect permanent (301), drop `/configurator` from the sitemap. |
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
5. **"Colours on screens differ from the real panel. Ask for a free sample chip."** A sample request is the standard answer for this product and it is also a lead. Needs Abe's yes: does he send samples, and for which materials?
6. **Make the swatches on material pages clickable:** click opens the large preview and "See stall kits in this colour" carries the colour into the product page.
7. Say which colours are in the Quick Ship programme and which add lead time, once Abe gives the list.
