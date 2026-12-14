/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { createRootRoute, HeadContent, Outlet, Scripts, useRouterState } from '@tanstack/react-router'
import css from '../styles.css?url'
import { SiteChrome } from '../shell/SiteChrome'

// Fonts, the style-bold class and the header and footer match the main site's root layout.
export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap' },
      { rel: 'stylesheet', href: css },
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico', sizes: 'any' },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png' },
      { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
      { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
    ],
  }),
  component: () => (
    <Document>
      <Chrome><Outlet /></Chrome>
    </Document>
  ),
})

// The portal is a login-only tool with its own header, so it skips the public site's header and footer.
function Chrome({ children }: { children: ReactNode }) {
  const portal = useRouterState({ select: (s) => s.location.pathname.startsWith('/portal') })
  return portal ? <>{children}</> : <SiteChrome>{children}</SiteChrome>
}

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="style-bold">
      <head><HeadContent /></head>
      <body className="pb-20 sm:pb-0">{children}<Scripts /></body>
    </html>
  )
}
