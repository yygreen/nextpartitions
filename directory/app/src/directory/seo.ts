// Page metadata helpers. Sample-data pages are never indexed.
// The directory has its own address; the shop is the main site.
export const SITE = 'https://installers.nextpartitions.com'
export const MAIN_SITE = 'https://nextpartitions.com'
// DIRECTORY_NOINDEX=1 keeps every page out of search engines (until the wording has had its legal review).
const NOINDEX_ALL = typeof process !== 'undefined' && process.env?.DIRECTORY_NOINDEX === '1'
const abs = (path: string) => (path.startsWith('http') ? path : SITE + path)

export function pageHead(o: { title: string; description: string; path: string; sample: boolean; jsonLd?: object[] }) {
  return {
    meta: [
      { title: o.title },
      { name: 'description', content: o.description },
      { property: 'og:title', content: o.title },
      { property: 'og:description', content: o.description },
      ...(o.sample || NOINDEX_ALL ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
    ],
    links: [{ rel: 'canonical', href: SITE + o.path }],
    scripts: (o.jsonLd ?? []).map((d) => ({ type: 'application/ld+json', children: JSON.stringify(d) })),
  }
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, n) => ({ '@type': 'ListItem', position: n + 1, name: it.name, item: abs(it.path) })),
  }
}
