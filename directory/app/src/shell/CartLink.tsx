// The cart lives on nextpartitions.com (browser storage there can't be read from this subdomain). The main site
// writes the item count to a cookie shared across *.nextpartitions.com; with items, the same cart button shows
// here and opens the cart on the main site. Like the main site, nothing shows while the cart is empty.
import { useEffect, useState } from 'react'
import { ShoppingCart } from 'lucide-react'
import { MAIN } from './SiteLink'
import { buttonVariants } from './ui/button'
import { cn } from './cn'

export const CART_COOKIE = 'np_cart_count'

export function readCartCount(cookie: string): number {
  const m = cookie.match(/(?:^|;\s*)np_cart_count=(\d{1,4})(?:;|$)/)
  return m ? Number(m[1]) : 0
}

export function CartLink() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const read = () => setCount(readCartCount(document.cookie))
    read()
    window.addEventListener('focus', read)
    return () => window.removeEventListener('focus', read)
  }, [])
  if (count < 1) return null
  return (
    <a href={`${MAIN}/?cart=open`} className={cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'relative border-border')} aria-label="Open shopping cart" title="Shopping cart">
      <ShoppingCart className="h-5 w-5" />
      <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs font-semibold bg-brand-red text-brand-red-foreground border-0">{count}</span>
    </a>
  )
}
