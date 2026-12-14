// The header and footer are copies of the main site's; here every link leaves the subdomain for nextpartitions.com.
import type { AnchorHTMLAttributes } from 'react'

export const MAIN = 'https://nextpartitions.com'

export function SiteLink({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href={MAIN + (to === '/' ? '/' : to)} {...rest} />
}
