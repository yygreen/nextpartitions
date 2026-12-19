# Product rename (prepared 2026-12-10, not applied yet)

The 96 kit products carry the same names and addresses as PartitionPlus
("Bathroom Partitions - 2 Stalls - Right Hand Between Walls Standard",
`bathroom-partitions-2-stalls-between-walls-right-hand-standard`). This renames them to our own pattern.

## New pattern

- Name: `2-Stall Bathroom Partition Kit – Between Walls, Right Hand`; with an accessible stall: `2-Stall ADA Bathroom Partition Kit – Between Walls, Right Hand`
- Address: `/products/2-stall-bathroom-partition-kit-between-walls-right-hand` (ADA: `2-stall-ada-bathroom-partition-kit-…`)
- "Standard" is dropped (a kit without "ADA" is the standard one); "In Corner" becomes "Corner"; "Free Standing" becomes "Freestanding".
- The four addresses ending in `-copy` or `-2` get clean addresses.

Full list of all 96: `rename-map.csv` (current name, new name, current address, new address).

## Steps

1. Agree the pattern (Abe or the agency lead).
2. Merge the site branch `claude/product-rename-prep` (site repo). After that the shop filters read both the old and the new names, and an old address redirects to its new one as soon as Shopify no longer knows the old one. Nothing visible changes at this point.
3. Run the rename in Shopify: `node scripts/rename-products.mjs` in the site repo shows the changes, `--apply` makes them, `--undo --apply` reverses them. It needs the Shopify admin key the site already uses (in Lovable's secrets); never paste it in chat.
4. Check: a shop filter, one product under its new address, one old address (must land on the new one).

## Not covered

- Image file names on Shopify's servers still follow the old pattern (`bathroom-partitions-2-stalls-…_800x.jpg`). Changing them means uploading the 96 images again under new names.
- Product description text: not compared in full with PartitionPlus yet.
- The Designer does not read product names, so it needs no change.
