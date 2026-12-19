// The header and footer are copies of nextpartitions.com's own (src/components/Header.tsx and Footer.tsx in the
// site's code), so this subdomain looks like the same site. When the main site's header or footer changes,
// copy the change here; only the link component and the cart button differ (see SiteLink and CartLink).
import type { ReactNode } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'

export function SiteChrome({ children, logoSrc: _logoSrc }: { children: ReactNode; logoSrc?: string }) {
  return <><Header /><div className="pb-16">{children}</div><Footer /></>
}
