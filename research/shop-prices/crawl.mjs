// Pulls every product in the Next Partitions shop with every variant (option combination) and its price, from the
// shop's public storefront feed (the same one nextpartitions.com/products reads). Selling prices only.
// Run: node crawl.mjs <path to the site repo>   -> products.json, variants.csv, summary.json
import { readFileSync, writeFileSync } from 'node:fs'
const site = process.argv[2]
const src = readFileSync(`${site}/src/lib/shopify.ts`, 'utf8')
const val = (n) => { const m = src.match(new RegExp(`${n}\\s*=\\s*[\`"']([^\`"']+)`)); return m && m[1] }
const consts = Object.fromEntries([...src.matchAll(/const (\w+)\s*=\s*[`"']([^`"']+)[`"']/g)].map((m) => [m[1], m[2]]))
let url = consts.SHOPIFY_STOREFRONT_URL; for (let i = 0; i < 5; i++) url = url.replace(/\$\{(\w+)\}/g, (_, k) => consts[k])
const token = consts.SHOPIFY_STOREFRONT_TOKEN
const gql = async (query, variables) => {
  for (let t = 0; t < 5; t++) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token }, body: JSON.stringify({ query, variables }) })
    const j = await r.json().catch(() => null)
    if (r.ok && j?.data && !j.errors) return j.data
    if (t === 4) throw new Error(`Shopify ${r.status} ${JSON.stringify(j?.errors ?? '').slice(0, 300)}`)
    await new Promise((s) => setTimeout(s, 1500 * (t + 1)))
  }
}
const V = `pageInfo { hasNextPage endCursor } edges { node { id title sku availableForSale price { amount currencyCode } compareAtPrice { amount } selectedOptions { name value } } }`
const P = `query($after:String){ products(first:50, after:$after){ pageInfo{hasNextPage endCursor} edges{ node{ id handle title productType vendor tags description onlineStoreUrl options{name values} priceRange{minVariantPrice{amount} maxVariantPrice{amount}} variants(first:250){ ${V} } } } } }`
const MORE = `query($id:ID!,$after:String){ product(id:$id){ variants(first:250, after:$after){ ${V} } } }`
const products = []
let after = null
do {
  const d = await gql(P, { after })
  for (const { node } of d.products.edges) {
    let vs = node.variants.edges.map((e) => e.node), pi = node.variants.pageInfo
    while (pi.hasNextPage) { const m = await gql(MORE, { id: node.id, after: pi.endCursor }); vs = vs.concat(m.product.variants.edges.map((e) => e.node)); pi = m.product.variants.pageInfo }
    products.push({ ...node, variants: vs })
  }
  after = d.products.pageInfo.hasNextPage ? d.products.pageInfo.endCursor : null
  console.error(products.length, 'products')
} while (after)
writeFileSync('products.json', JSON.stringify({ fetched: new Date().toISOString(), products }, null, 1))
const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`
const rows = [['handle', 'title', 'type', 'variant', 'options', 'sku', 'price', 'available'].join(',')]
for (const p of products) for (const v of p.variants) rows.push([p.handle, p.title, p.productType, v.title, v.selectedOptions.map((o) => `${o.name}=${o.value}`).join('; '), v.sku, v.price.amount, v.availableForSale].map(q).join(','))
writeFileSync('variants.csv', rows.join('\n') + '\n')
const types = {}
for (const p of products) { const t = (types[p.productType || '(none)'] ??= { products: 0, variants: 0 }); t.products++; t.variants += p.variants.length }
writeFileSync('summary.json', JSON.stringify({ fetched: new Date().toISOString(), products: products.length, variants: rows.length - 1, types }, null, 1))
console.log(JSON.stringify({ products: products.length, variants: rows.length - 1, types }, null, 1))
