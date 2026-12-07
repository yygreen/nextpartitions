# UTM tagging for Next Partitions links (December 7, 2026)

The site keeps the UTM tags, ad click ids, referring site and landing page of each visitor's first visit and latest campaign visit (90 days) and stores them with every quote request, contact form, parts request and Shopify cart. That only works for our own links if they carry UTM tags. Google Ads adds its click id (gclid) by itself when auto-tagging is on.

## Rules

- All lower case, words joined with hyphens: `utm_source=youtube`, never `YouTube` or `you tube`.
- utm_source = the place (google, bing, youtube, gbp, email, installer-directory, linkedin).
- utm_medium = the kind of traffic (cpc, video, email, organic-profile, referral, social).
- utm_campaign = what it is for (install-videos, weekly-update, dfw-launch, quote-follow-up).
- utm_content (optional) = which link or creative (description-link, end-card, signature).
- Never tag links between our own pages: that would overwrite the real source.

## Ready-made tags

| Where | Tags |
|---|---|
| YouTube video descriptions | utm_source=youtube&utm_medium=video&utm_campaign=install-videos&utm_content=<video-key> |
| Google Business Profile website link | utm_source=gbp&utm_medium=organic-profile&utm_campaign=profile |
| Google Business Profile posts | utm_source=gbp&utm_medium=organic-profile&utm_campaign=post-<yyyy-mm> |
| Abe's email signature | utm_source=email&utm_medium=email&utm_campaign=signature |
| Quote follow-up emails | utm_source=email&utm_medium=email&utm_campaign=quote-follow-up |
| Installer directory links to the configurator | utm_source=installer-directory&utm_medium=referral&utm_campaign=<area> |
| Manufacturer dealer listings | utm_source=<brand>&utm_medium=referral&utm_campaign=dealer-listing |
| Trade directories (Thomasnet and similar) | utm_source=<directory>&utm_medium=referral&utm_campaign=listing |

Example: `https://nextpartitions.com/get-a-quote?utm_source=youtube&utm_medium=video&utm_campaign=install-videos&utm_content=obd`

## Google Ads

Keep auto-tagging on (Admin > Account settings > Auto-tagging): it adds gclid, which the site stores with the lead, so closed deals can later be uploaded to Google Ads as offline conversions. Microsoft Ads: turn on auto-tagging of msclkid.
