import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({ routeTree, trailingSlash: 'always', scrollRestoration: true, defaultNotFoundComponent: () => <p className="p-8">Page not found.</p> })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
