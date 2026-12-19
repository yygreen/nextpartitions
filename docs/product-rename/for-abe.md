# For Abe: renaming the 96 kit products (about 10 minutes)

Do this only after we tell you the website update is merged. Before that, the list Lovable needs isn't in the project yet.

## Steps

1. Open lovable.dev, sign in, and open the project "Commercial Partitions".
2. Click into the chat box at the bottom left.
3. Copy everything in the grey box below, paste it into the chat box and press Enter.
4. Lovable renames one product first and stops. Reply `yes, continue` if the new name looks right.
5. When it reports it is finished, send us a screenshot of its last message. We check the live site from our side.

If Lovable says it can't do it, or asks something you're unsure about, don't answer it: send us a screenshot.

## Text to paste into Lovable

```
Rename the 96 stall kit products in our Shopify store. Change only each product's title and its handle (URL address). Do not change prices, variants, options, images, descriptions, tags, weights or anything else, and do not change any website code.

The list is already in this project: scripts/product-rename-map.json. Each entry has oldHandle, oldTitle, newTitle and newHandle. For every entry, find the Shopify product whose handle is oldHandle and set its title to newTitle and its handle to newHandle. Use the list exactly as written; do not invent or adjust names.

Do it in this order:
1. Rename only the first product in the list. Show me its old and new title and handle, then stop and wait for me to say "yes, continue".
2. After I confirm, rename the other 95.
3. Then read all 96 products back from Shopify and confirm every title and handle matches the list. Tell me how many were renamed, how many were already renamed, and list any that failed.

Rules:
- If you can change titles but not handles, change nothing and tell me. Half a rename is worse than none.
- If a product in the list isn't found under its old handle, check whether it already has the new handle; if so, count it as already done. Otherwise list it as not found and continue.
- Do not create Shopify URL redirects. The website already forwards the old addresses.
- If you don't have permission to edit products in Shopify, say so plainly and stop.
```
